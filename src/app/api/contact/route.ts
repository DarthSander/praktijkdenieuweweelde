// Neemt het contactformulier aan. Eerst opslaan, dan pas mailen: gaat de mail
// onderweg stuk, dan staat de aanvraag er nog en is hij in het beheergedeelte
// terug te vinden. Voorheen stuurde de browser rechtstreeks naar Web3Forms,
// waardoor een niet-bezorgde mail een verloren cliënt betekende.
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/email";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MAX = { naam: 120, email: 160, telefoon: 40, partner: 120, bericht: 4000, pad: 300 } as const;

function veld(waarde: unknown, max: number): string | null {
  if (typeof waarde !== "string") return null;
  const schoon = waarde.trim().slice(0, max);
  return schoon.length ? schoon : null;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Ongeldige aanvraag" }, { status: 400 });
  }

  // Het vinkje dat alleen een robot aanzet.
  if (body.botcheck === true) return Response.json({ ok: true, opgeslagen: false });

  const naam = veld(body.naam, MAX.naam);
  const email = veld(body.email, MAX.email);
  const telefoon = veld(body.telefoon, MAX.telefoon);
  const partner = veld(body.partner, MAX.partner);
  const bericht = veld(body.bericht, MAX.bericht);
  const pad = veld(body.pad, MAX.pad);

  if (!naam || !email || !EMAIL_RE.test(email)) {
    return Response.json({ error: "Vul alsjeblieft je naam en je e-mailadres in." }, { status: 400 });
  }

  const id = randomUUID();

  // Opslaan is de belangrijkste stap. Lukt dat niet, dan zeggen we dat eerlijk
  // in plaats van te doen alsof het bericht binnen is.
  try {
    const sql = getSql();
    await sql`
      insert into contact_berichten (id, naam, email, telefoon, partner, bericht, pad)
      values (${id}, ${naam}, ${email}, ${telefoon}, ${partner}, ${bericht}, ${pad})
    `;
  } catch (err) {
    console.error("Contactbericht opslaan mislukt", err);
    return Response.json(
      { error: "Het lukte niet om je bericht op te slaan. Probeer het zo nog eens." },
      { status: 500 },
    );
  }

  // De mail mag misgaan zonder dat de bezoeker een foutmelding krijgt: het
  // bericht staat al veilig, en in het beheer is te zien dat hij niet wegging.
  try {
    await sendNotificationEmail({
      subject: "Nieuw contactverzoek via de website",
      replyTo: email || undefined,
      body: [
        `Van: ${naam}`,
        partner ? `Partner: ${partner}` : null,
        `E-mail: ${email}`,
        telefoon ? `Telefoon: ${telefoon}` : null,
        pad ? `Pagina: ${pad}` : null,
        "",
        bericht ?? "(geen bericht meegestuurd)",
      ]
        .filter((r) => r !== null)
        .join("\n"),
    });
    const sql = getSql();
    await sql`update contact_berichten set mail_verstuurd_at = now() where id = ${id}`;
  } catch (err) {
    console.error("Melding over contactverzoek mislukt", err);
  }

  return Response.json({ ok: true });
}
