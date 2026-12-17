import type { NextRequest } from "next/server";
import { getSql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Hoe lang bezoekgegevens blijven staan. De privacyverklaring noemt dit ook. */
const MAANDEN = 12;

/** Adressen waar scanners naar zoeken. De teller laat ze er sinds kort niet
 *  meer in, maar wat er al stond moet er ook uit, anders blijven de cijfers
 *  scheef. Dezelfde patronen als in /api/track. */
const SCAN_SQL =
  "(\\.(php|asp|aspx|jsp|env|git|sql|bak|zip|tar|gz|cgi)($|\\?)|sitemap[-_]|wp-|wordpress|xmlrpc|phpmyadmin|/(vendor|cgi-bin|owa|autodiscover)/)";

/**
 * Wist chatgesprekken ouder dan 30 dagen en bezoekgegevens ouder dan een jaar.
 * De privacyverklaring belooft dat ze automatisch verdwijnen, dus dit moet
 * draaien zonder dat iemand erop klikt. Vercel roept dit dagelijks aan volgens
 * het schema in vercel.json.
 *
 * Bezoeken en paginaweergaven hangen met "on delete cascade" aan de bezoeker,
 * dus die verdwijnen mee.
 *
 * Staat CRON_SECRET in de omgeving, dan moet de aanroep die sleutel meesturen;
 * Vercel doet dat zelf. Zonder die variabele is de route open, en dat kan:
 * hij verwijdert alleen wat sowieso weg moest en geeft verder niets prijs.
 */
export async function GET(req: NextRequest) {
  const geheim = process.env.CRON_SECRET;
  if (geheim && req.headers.get("authorization") !== `Bearer ${geheim}`) {
    return new Response(null, { status: 401 });
  }

  try {
    const sql = getSql();
    const rows = (await sql`select purge_old_chat() as verwijderd`) as {
      verwijderd: number | null;
    }[];
    const bezoekers = (await sql.query(
      `delete from visitors
       where last_seen < now() - interval '${MAANDEN} months'
       returning id`,
    )) as { id: string }[];
    const aanvragen = (await sql.query(
      `delete from leads
       where created_at < now() - interval '${MAANDEN} months'
       returning id`,
    )) as { id: string }[];
    // Wat scanners hebben achtergelaten. Eerst de weergaven, dan de bezoeken,
    // en tot slot de bezoekers die daardoor niets meer hebben.
    const weergaven = (await sql.query(
      `delete from pageviews where path ~* $1 returning id`,
      [SCAN_SQL],
    )) as { id: string }[];
    const bezoeken = (await sql.query(
      `delete from visits where landing_path ~* $1 or current_path ~* $1 returning id`,
      [SCAN_SQL],
    )) as { id: string }[];
    const leeg = (await sql.query(
      `delete from visitors v
        where v.last_seen < now() - interval '1 day'
          and not exists (select 1 from visits s where s.visitor_id = v.id)
          and not exists (select 1 from leads l where l.visitor_id = v.id)
       returning v.id`,
    )) as { id: string }[];

    return Response.json({
      ok: true,
      chats: rows[0]?.verwijderd ?? 0,
      bezoekers: bezoekers.length,
      aanvragen: aanvragen.length,
      scanWeergaven: weergaven.length,
      scanBezoeken: bezoeken.length,
      legeBezoekers: leeg.length,
    });
  } catch (err) {
    console.error("Opschonen mislukt", err);
    return Response.json({ ok: false }, { status: 500 });
  }
}
