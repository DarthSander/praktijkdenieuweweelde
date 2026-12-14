// Serverkant van het eenmalige online gesprek: betaling bevestigen en melden.
import { getSql } from "@/lib/db";
import { leesBetaling } from "@/lib/mollie";
import { sendNotificationEmail } from "@/lib/email";
import { createInvite } from "@/lib/intake";
import { sendIntakeMagicLink } from "@/lib/intake-mail";
import { UITNODIGING_GESPREK } from "@/lib/intake-teksten";

const ONTVANGER =
  process.env.EVA_EMAIL || process.env.MAIL_TO || "Info@praktijkdenieuweweelde.nl";

/**
 * Vraagt bij Mollie na of deze betaling rond is en zet de boeking dan op
 * 'betaald'. Twee keer aanroepen kan geen kwaad: de update doet alleen iets
 * zolang de status nog niet om is, dus de melding gaat ook maar één keer weg.
 */
export async function markeerBetaald(mollieId: string): Promise<"betaald" | "genegeerd"> {
  const stand = await leesBetaling(mollieId);
  if (!stand.betaald) return "genegeerd";

  const sql = getSql();
  const rijen = (await sql`
    update gesprek_boekingen
       set status = 'betaald', betaald_at = now()
     where mollie_id = ${mollieId}
       and status = 'wacht_op_betaling'
    returning id, naam, email, samenstelling
  `) as { id: string; naam: string; email: string; samenstelling: string }[];

  if (!rijen.length) return "genegeerd";

  const boeking = rijen[0];
  const wie = boeking.samenstelling === "samen" ? "samen met de partner" : "alleen";

  // De klant krijgt meteen een bevestiging met een persoonlijke link naar de
  // verkorte vragenlijst. Mislukt dat, dan blijft de betaling gewoon staan en
  // kan Eva de link alsnog met de hand sturen vanuit haar beheergedeelte.
  try {
    const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.praktijkdenieuweweelde.nl").replace(/\/$/, "");
    const { rawToken } = await createInvite({
      name: boeking.naam,
      email: boeking.email,
      createdBy: "online gesprek",
      kort: true,
    });
    await sendIntakeMagicLink({
      toEmail: boeking.email,
      name: boeking.naam,
      link: `${site}/intake/${rawToken}`,
      teksten: UITNODIGING_GESPREK.nl,
    });
    await sql`
      update gesprek_boekingen set vragenlijst_verstuurd_at = now() where id = ${boeking.id}
    `;
  } catch (err) {
    // De kolom blijft leeg, en dat is precies wat het beheer laat zien.
    console.error("Bevestigingsmail met vragenlijst mislukt", err);
  }
  try {
    await sendNotificationEmail({
      toEmail: ONTVANGER,
      subject: "Nieuwe boeking eenmalig online gesprek",
      body: `Van ${boeking.naam} (${boeking.email}), ${wie}.\n\nStuur een paar momenten en daarna het korte vragenformulier. De boeking staat in je beheergedeelte.`,
    });
  } catch (err) {
    console.error("Melding over nieuwe gespreksboeking mislukt", err);
  }
  return "betaald";
}
