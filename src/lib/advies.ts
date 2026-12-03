// Online relatieadvies: de vaste gegevens en de hulpjes rond een aanvraag.
// De betaling loopt via Mollie; de leeslink werkt net als bij de intake met
// een token waarvan alleen de hash wordt bewaard.
import { createHash, randomBytes } from "node:crypto";

/** Wat de klant betaalt, inclusief btw. In centen, zodat er niets afrondt. */
export const BEDRAG_CENT = 9500;

/** Hoeveel werkdagen de klant op het advies wacht. Staat ook op de pagina. */
export const WERKDAGEN = 5;
/** Getallen tot twaalf worden in de lopende tekst voluit geschreven. */
export const WERKDAGEN_WOORD = "vijf";

/** Hoe lang de leeslink werkt. */
export const LINK_DAGEN = 30;

/** De maximale lengte per veld. Het formulier bewaakt dezelfde grenzen. */
export const MAX = {
  naam: 80,
  email: 120,
  situatie: 1500,
  hoelang: 120,
  geprobeerd: 500,
  vraag: 300,
} as const;

export type AdviesStatus = "wacht_op_betaling" | "betaald" | "verstuurd" | "terugbetaald";

export const STATUS_LABEL: Record<AdviesStatus, string> = {
  wacht_op_betaling: "Wacht op betaling",
  betaald: "Te schrijven",
  verstuurd: "Verstuurd",
  terugbetaald: "Terugbetaald",
};

export function bedragInEuro(cent: number = BEDRAG_CENT): string {
  return (cent / 100).toFixed(2).replace(".", ",");
}

/** Mollie wil het bedrag als "95.00". */
export function bedragVoorMollie(cent: number = BEDRAG_CENT): string {
  return (cent / 100).toFixed(2);
}

export function maakToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(ruw: string): string {
  return createHash("sha256").update(ruw).digest("hex");
}

/** Knipt en schoont een veld uit het formulier. Leeg wordt null. */
export function veld(waarde: unknown, max: number): string | null {
  if (typeof waarde !== "string") return null;
  const schoon = waarde.trim().slice(0, max);
  return schoon.length ? schoon : null;
}
