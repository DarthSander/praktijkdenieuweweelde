// Het advies opslaan en versturen. Alleen bereikbaar als je bent ingelogd.
import type { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/email";
import { LINK_DAGEN, hashToken, maakToken } from "@/lib/advies";

export const runtime = "nodejs";

function basis(req: NextRequest): string {
  const uit = process.env.NEXT_PUBLIC_SITE_URL;
  if (uit) return uit.replace(/\/$/, "");
  const host = req.headers.get("host") ?? "www.praktijkdenieuweweelde.nl";
  const schema = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${schema}://${host}`;
}

export async function POST(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return Response.json({ error: "Niet ingelogd" }, { status: 401 });

  let body: { id?: string; advies?: string; actie?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ error: "Ongeldige aanvraag" }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  const advies = typeof body.advies === "string" ? body.advies.trim() : "";
  const actie = body.actie === "versturen" ? "versturen" : "bewaren";
  if (!id) return Response.json({ error: "Aanvraag ontbreekt" }, { status: 400 });

  const sql = getSql();

  if (actie === "bewaren") {
    await sql`update advies_aanvragen set advies = ${advies || null} where id = ${id}`;
    return Response.json({ ok: true });
  }

  if (!advies) return Response.json({ error: "Er staat nog geen advies." }, { status: 400 });

  // Nieuwe token: wie de link opnieuw krijgt, krijgt ook een nieuwe geldigheid.
  const ruw = maakToken();
  const rijen = (await sql`
    update advies_aanvragen
       set advies = ${advies},
           status = 'verstuurd',
           verstuurd_at = now(),
           token_hash = ${hashToken(ruw)},
           token_expires_at = now() + (${LINK_DAGEN} || ' days')::interval
     where id = ${id}
       and status in ('betaald', 'verstuurd')
    returning naam, email
  `) as { naam: string; email: string }[];

  if (!rijen.length) {
    return Response.json({ error: "Deze aanvraag staat niet klaar om te versturen." }, { status: 409 });
  }

  const { naam, email } = rijen[0];
  const link = `${basis(req)}/advies/${ruw}`;
  try {
    await sendNotificationEmail({
      toEmail: email,
      subject: "Je advies staat klaar",
      body:
        `Hoi ${naam},\n\n` +
        `Ik heb naar je vraag gekeken. Je leest mijn antwoord via onderstaande link. ` +
        `Die link is van jou alleen en werkt ${LINK_DAGEN} dagen.\n\n${link}\n\n` +
        `Hartelijke groet,\nEva Mulder\nRelatiepraktijk de Nieuwe Weelde`,
    });
  } catch (err) {
    console.error("Mail met de adviesLink mislukt", err);
    return Response.json({ error: "Het advies is bewaard, maar de mail ging niet weg.", link }, { status: 502 });
  }

  return Response.json({ ok: true, link });
}
