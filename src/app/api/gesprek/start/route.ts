// Neemt het boekingsformulier aan, legt de boeking vast en stuurt de bezoeker
// door naar Mollie. De boeking staat op dit moment al in de database, maar met
// status wacht_op_betaling; Eva ziet hem pas zodra er betaald is.
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { getSql } from "@/lib/db";
import { isTestsleutel, maakBetaling } from "@/lib/mollie";
import { ANDERS, BEDRAG_CENT, MAX, MOMENTEN, bedragVoorMollie, keuzeKlopt, veld } from "@/lib/gesprek";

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
      { error: "Het formulier staat even uit. Neem contact op via het contactformulier." },
      { status: 503 },
    );
  }

  const naam = veld(body.naam, MAX.naam);
  const email = veld(body.email, MAX.email);
  const toelichting = veld(body.toelichting, MAX.toelichting);
  const samenstelling = body.samenstelling === "alleen" ? "alleen" : "samen";
  const momenten = Array.isArray(body.momenten)
    ? [...new Set(body.momenten.filter((d): d is string => typeof d === "string" && (MOMENTEN.includes(d) || d === ANDERS)))]
    : [];
  const herroeping = body.herroeping === true;
  const onveilig = body.onveilig === true;

  if (onveilig) {
    return Response.json(
      { error: "Bij onveiligheid is dit niet de goede plek. Neem contact op met je huisarts." },
      { status: 400 },
    );
  }
  if (!naam || !email || !EMAIL_RE.test(email)) {
    return Response.json({ error: "Vul alsjeblieft je naam en je e-mailadres in." }, { status: 400 });
  }
  if (body.samenstelling !== "samen" && body.samenstelling !== "alleen") {
    return Response.json({ error: "Geef aan of je samen of alleen aansluit." }, { status: 400 });
  }
  if (!keuzeKlopt(momenten)) {
    return Response.json(
      { error: "Kruis minstens drie momenten aan, of geef aan dat geen van deze tijden uitkomt." },
      { status: 400 },
    );
  }
  if (!herroeping) {
    return Response.json(
      { error: "Zonder je akkoord op het laatste vinkje kan ik de afspraak niet vastleggen." },
      { status: 400 },
    );
  }

  const id = randomUUID();
  try {
    const sql = getSql();
    await sql`
      insert into gesprek_boekingen
        (id, naam, email, samenstelling, toelichting, momenten, herroeping_akkoord, bedrag_cent)
      values
        (${id}, ${naam}, ${email}, ${samenstelling}, ${toelichting}, ${momenten}, ${herroeping}, ${BEDRAG_CENT})
    `;

    const url = basis(req);
    const betaling = await maakBetaling({
      bedrag: bedragVoorMollie(),
      // Deze tekst komt op het bankafschrift. Bewust neutraal.
      omschrijving: "Online gesprek",
      redirectUrl: `${url}/online-relatietherapie/bedankt?boeking=${id}`,
      webhookUrl: `${url}/api/gesprek/webhook`,
      aanvraagId: id,
    });

    await sql`update gesprek_boekingen set mollie_id = ${betaling.id} where id = ${id}`;
    return Response.json({ ok: true, betaalUrl: betaling.checkoutUrl });
  } catch (err) {
    console.error("Boeking eenmalig gesprek mislukt", err);
    return Response.json(
      { error: "Het lukte niet om de betaling klaar te zetten. Probeer het zo nog eens." },
      { status: 500 },
    );
  }
}
