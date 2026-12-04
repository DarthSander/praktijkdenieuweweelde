// Neemt het formulier aan, legt de aanvraag vast en stuurt de bezoeker door
// naar Mollie. De vraag staat op dit moment al in de database, maar met
// status wacht_op_betaling; Eva ziet hem pas zodra er betaald is.
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { isTestsleutel, maakBetaling } from "@/lib/mollie";
import { BEDRAG_CENT, MAX, bedragVoorMollie, veld } from "@/lib/advies";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function basis(req: NextRequest): string {
  const uit = process.env.NEXT_PUBLIC_SITE_URL;
  if (uit) return uit.replace(/\/$/, "");
  const host = req.headers.get("host") ?? "www.praktijkdenieuweweelde.nl";
  const schema = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${schema}://${host}`;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Ongeldige aanvraag" }, { status: 400 });
  }

  // Een veld dat alleen een robot invult.
  if (veld(body.bedrijfsnaam2, 100)) return Response.json({ ok: true });

  // Met een testsleutel komt er geen geld binnen, dus nemen we niets aan.
  if (isTestsleutel()) {
    return Response.json(
      { error: "Het formulier staat even uit. Stuur je vraag via het contactformulier." },
      { status: 503 }
    );
  }

  const naam = veld(body.naam, MAX.naam);
  const email = veld(body.email, MAX.email);
  const situatie = veld(body.situatie, MAX.situatie);
  const vraag = veld(body.vraag, MAX.vraag);
  const hoelang = veld(body.hoelang, MAX.hoelang);
  const geprobeerd = veld(body.geprobeerd, MAX.geprobeerd);
  const herroeping = body.herroeping === true;
  const onveilig = body.onveilig === true;

  if (onveilig) {
    return Response.json(
      { error: "Bij onveiligheid is dit niet de goede plek. Neem contact op met je huisarts." },
      { status: 400 },
    );
  }
  if (!naam || !email || !EMAIL_RE.test(email) || !situatie || !vraag) {
    return Response.json({ error: "Vul alsjeblieft alle verplichte velden in." }, { status: 400 });
  }
  if (!herroeping) {
    return Response.json(
      { error: "Zonder je akkoord op het laatste vinkje mag ik niet aan je advies beginnen." },
      { status: 400 },
    );
  }

  const id = randomUUID();
  try {
    const sql = getSql();
    await sql`
      insert into advies_aanvragen
        (id, naam, email, situatie, hoelang, geprobeerd, vraag, herroeping_akkoord, bedrag_cent)
      values
        (${id}, ${naam}, ${email}, ${situatie}, ${hoelang}, ${geprobeerd}, ${vraag}, ${herroeping}, ${BEDRAG_CENT})
    `;

    const url = basis(req);
    const betaling = await maakBetaling({
      bedrag: bedragVoorMollie(),
      // Deze tekst komt op het bankafschrift. Bewust neutraal.
      omschrijving: "Online advies",
      redirectUrl: `${url}/online-relatieadvies/bedankt?aanvraag=${id}`,
      webhookUrl: `${url}/api/advies/webhook`,
      aanvraagId: id,
    });

    await sql`update advies_aanvragen set mollie_id = ${betaling.id} where id = ${id}`;
    return Response.json({ ok: true, betaalUrl: betaling.checkoutUrl });
  } catch (err) {
    console.error("Aanvraag online advies mislukt", err);
    return Response.json(
      { error: "Het lukte niet om de betaling klaar te zetten. Probeer het zo nog eens." },
      { status: 500 },
    );
  }
}
