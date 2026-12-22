// Neemt de meldingen van de lichte teller aan.
//
// Wat hier NIET gebeurt, en bewust niet: geen IP-adres opslaan, geen
// plaatsnaam, geen leesduur, geen schuifgedrag, geen kenmerk dat langer leeft
// dan het tabblad van de bezoeker. Daardoor is er geen toestemming vooraf
// nodig. Wie daar iets aan toevoegt, moet de toestemmingsvraag terugzetten.
import { randomUUID } from "node:crypto";
import { after, type NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { readSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { sendPushToAll } from "@/lib/push";
import { referrerLabel } from "@/lib/visitor-format";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|preview|lighthouse|headless|pingdom|uptime|monitor|curl|wget|python-requests|axios|node-fetch/i;
const MAX_BODY = 8_000;

/** Adressen waar scanners naar zoeken. Die bestaan hier niet en tellen niet mee,
 *  ook niet als de scanner zich voordoet als een gewone browser. */
const SCAN_RE =
  /\.(php|asp|aspx|jsp|env|git|sql|bak|zip|tar|gz|cgi)(\?|$)|sitemap[-_]|wp-|wordpress|xmlrpc|phpmyadmin|\/\.well-known\/(?!security)|\/(vendor|cgi-bin|owa|autodiscover)\//i;

function str(v: unknown, max: number): string | null {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
}

/** Leest utm_source uit de zoekreeks, voor de herkomst. */
function utm(zoekreeks: string | null, naam: string): string | null {
  if (!zoekreeks) return null;
  try {
    return new URLSearchParams(zoekreeks).get(naam)?.slice(0, 100) || null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT_RE.test(ua)) return new Response(null, { status: 204 });

  // Eigen bezoeken tellen niet mee zolang je ingelogd bent in het beheer.
  if (readSessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
    return new Response(null, { status: 204 });
  }

  const ruw = await req.text();
  if (ruw.length > MAX_BODY) return new Response(null, { status: 413 });

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(ruw) as Record<string, unknown>;
  } catch {
    return new Response(null, { status: 400 });
  }

  const bezoek = typeof data.bezoek === "string" && UUID_RE.test(data.bezoek) ? data.bezoek : null;
  if (!bezoek) return new Response(null, { status: 400 });

  // Alleen het land. Geen stad, geen regio, geen IP-adres.
  const land = req.headers.get("x-vercel-ip-country")?.slice(0, 2) ?? null;

  try {
    const sql = getSql();

    if (data.type === "pageview") {
      const path = str(data.path, 300);
      if (!path) return new Response(null, { status: 400 });
      if (SCAN_RE.test(path)) return new Response(null, { status: 204 });
      const title = str(data.title, 200);
      const referrer = str(data.referrer, 300);
      const zoekreeks = str(data.zoekreeks, 300);

      // visits en pageviews verwijzen naar visitors, dus die rij moet er zijn.
      // In dit lichte model is een "bezoeker" niets meer dan het bezoek zelf:
      // het kenmerk verdwijnt als de browser dicht gaat.
      await sql`
        insert into visitors (id, country)
        values (${bezoek}, ${land})
        on conflict (id) do update set last_seen = now()
      `;

      const rijen = (await sql`
        insert into visits (id, visitor_id, landing_path, current_path, referrer,
                            utm_source, utm_medium, utm_campaign, country)
        values (${bezoek}, ${bezoek}, ${path}, ${path}, ${referrer},
                ${utm(zoekreeks, "utm_source")}, ${utm(zoekreeks, "utm_medium")},
                ${utm(zoekreeks, "utm_campaign")}, ${land})
        on conflict (id) do update set
          last_activity_at = now(),
          current_path = excluded.current_path
        returning (xmax = 0) as nieuw, landing_path, referrer, utm_source
      `) as { nieuw: boolean; landing_path: string; referrer: string | null; utm_source: string | null }[];

      await sql`
        insert into pageviews (id, visit_id, visitor_id, path, title)
        values (${randomUUID()}, ${bezoek}, ${bezoek}, ${path}, ${title})
      `;

      // Alleen bij de eerste pagina van een bezoek een melding, anders piept
      // het bij elke klik.
      const eerste = rijen[0];
      if (eerste?.nieuw) {
        after(async () => {
          try {
            await sendPushToAll({
              title: "Iemand op de site",
              body: [`binnengekomen op ${eerste.landing_path}`, `via ${referrerLabel(eerste.referrer, eerste.utm_source)}`].join(" · "),
              url: "/admin/analyse",
              tag: bezoek,
            });
          } catch (err) {
            console.error("Pushmelding versturen mislukt", err);
          }
        });
      }

      return new Response(null, { status: 204 });
    }

    if (data.type === "lead") {
      // Alleen deze twee, en verder niets. Stond hier eerder een standaard op
      // "contact", waardoor elk onbekend bericht naar dit openbare eindpunt als
      // contactaanvraag in de cijfers belandde.
      const kind = data.kind === "intake" || data.kind === "contact" ? data.kind : null;
      if (!kind) return new Response(null, { status: 400 });
      const path = str(data.path, 300);
      await sql`
        insert into leads (id, visitor_id, visit_id, kind, path)
        select ${randomUUID()}, ${bezoek}, ${bezoek}, ${kind}, ${path}
        where exists (select 1 from visits where id = ${bezoek})
        on conflict (visit_id, kind) do nothing
      `;
      return new Response(null, { status: 204 });
    }

    return new Response(null, { status: 400 });
  } catch (err) {
    console.error("Meten mislukt", err);
    return new Response(null, { status: 500 });
  }
}
