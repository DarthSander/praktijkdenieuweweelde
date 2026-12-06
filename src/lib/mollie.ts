// Dunne laag om de Mollie-API. Alleen wat deze site nodig heeft.
const BASIS = "https://api.mollie.com/v2";

function sleutel(): string {
  const k = process.env.MOLLIE_API_KEY;
  if (!k) throw new Error("MOLLIE_API_KEY ontbreekt.");
  return k;
}

/**
 * Een testsleutel stuurt bezoekers naar het proefscherm van Mollie, waar geen
 * geld betaald wordt maar de bestelling wel als betaald kan terugkomen. Zolang
 * die sleutel is ingesteld blijft het formulier dicht.
 */
export function isTestsleutel(): boolean {
  return (process.env.MOLLIE_API_KEY ?? "").startsWith("test_");
}

type MolliePayment = {
  id: string;
  status: string;
  _links?: { checkout?: { href?: string } };
  metadata?: { aanvraagId?: string } | null;
};

async function roep(pad: string, init?: RequestInit): Promise<MolliePayment> {
  const res = await fetch(`${BASIS}${pad}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${sleutel()}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const body = (await res.json()) as MolliePayment & { detail?: string };
  if (!res.ok) throw new Error(body.detail ?? `Mollie HTTP ${res.status}`);
  return body;
}

/** Zet een betaling klaar en geeft het betaaladres terug. */
export async function maakBetaling(args: {
  bedrag: string;
  omschrijving: string;
  redirectUrl: string;
  webhookUrl: string;
  aanvraagId: string;
}): Promise<{ id: string; checkoutUrl: string }> {
  const p = await roep("/payments", {
    method: "POST",
    body: JSON.stringify({
      amount: { currency: "EUR", value: args.bedrag },
      description: args.omschrijving,
      redirectUrl: args.redirectUrl,
      webhookUrl: args.webhookUrl,
      metadata: { aanvraagId: args.aanvraagId },
      locale: "nl_NL",
    }),
  });
  const checkoutUrl = p._links?.checkout?.href;
  if (!checkoutUrl) throw new Error("Mollie gaf geen betaaladres terug.");
  return { id: p.id, checkoutUrl };
}

/**
 * Haalt de stand op bij Mollie zelf. Het bericht van Mollie bevat alleen een
 * nummer; wat die betaling waard is vragen we hier na. Daarom kan een vals
 * bericht niets forceren.
 */
export async function leesBetaling(id: string): Promise<{ betaald: boolean; status: string; aanvraagId?: string }> {
  const p = await roep(`/payments/${encodeURIComponent(id)}`);
  return { betaald: p.status === "paid", status: p.status, aanvraagId: p.metadata?.aanvraagId };
}
