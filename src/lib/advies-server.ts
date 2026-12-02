// Serverkant van het online relatieadvies: betaling bevestigen en melden.
import { getSql } from "@/lib/db";
import { leesBetaling } from "@/lib/mollie";
import { sendNotificationEmail } from "@/lib/email";

// Waar de melding heen gaat. Zonder dit stuurt Web3Forms naar het adres van
// het account, en dat is niet de mailbox van de praktijk.
const ONTVANGER =
  process.env.EVA_EMAIL || process.env.MAIL_TO || "Info@praktijkdenieuweweelde.nl";

/**
 * Vraagt bij Mollie na of deze betaling rond is en zet de aanvraag dan op
 * 'betaald'. Pas daarna is hij zichtbaar als werk. Twee keer aanroepen kan
 * geen kwaad: de update doet alleen iets zolang de status nog niet om is,
 * en de melding gaat dus ook maar één keer de deur uit.
 */
export async function markeerBetaald(mollieId: string): Promise<"betaald" | "genegeerd"> {
  const stand = await leesBetaling(mollieId);
  if (!stand.betaald) return "genegeerd";

  const sql = getSql();
  const rijen = (await sql`
    update advies_aanvragen
       set status = 'betaald', betaald_at = now()
     where mollie_id = ${mollieId}
       and status = 'wacht_op_betaling'
    returning id, naam, vraag
  `) as { id: string; naam: string; vraag: string }[];

  if (!rijen.length) return "genegeerd";

  const aanvraag = rijen[0];
  try {
    await sendNotificationEmail({
      toEmail: ONTVANGER,
      subject: "Nieuwe aanvraag online relatieadvies",
      body: `Van ${aanvraag.naam}.\n\nVraag: ${aanvraag.vraag}\n\nJe vindt de hele aanvraag in je beheergedeelte.`,
    });
  } catch (err) {
    // De betaling is rond; een mislukte melding mag dat niet terugdraaien.
    console.error("Melding over nieuwe adviesaanvraag mislukt", err);
  }
  return "betaald";
}
