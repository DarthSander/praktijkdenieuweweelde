// Eenmalig online gesprek: de vaste gegevens en de hulpjes rond een boeking.
// De betaling loopt via Mollie, net als bij het online advies. Er hoort geen
// leeslink bij: na betaling mailt Eva zelf een paar momenten.

/** Wat de klant betaalt, inclusief btw. In centen, zodat er niets afrondt. */
export const BEDRAG_CENT = 11500;

/** Het btw-tarief, voor het bedrag dat op de factuur komt. */
export const BTW = 0.21;

/** Hoe lang het gesprek duurt. Staat ook op de pagina. */
export const MINUTEN = 45;

/** Binnen hoeveel werkdagen Eva met momenten komt. */
export const REACTIE_WOORD = "meestal binnen één werkdag en uiterlijk binnen twee";

/** De momenten waarop Eva dit gesprek inplant. Mensen kruisen aan wat past;
 * zij stuurt daarna concrete data op de aangekruiste momenten. */
export const MOMENTEN: string[] = [
  "Maandag 10:00",
  "Maandag 13:00",
  "Maandag 19:30",
  "Dinsdag 19:00",
  "Donderdag 10:00",
  "Donderdag 13:00",
  "Donderdag 19:30",
  "Vrijdag 10:00",
  "Vrijdag 13:00",
  "Vrijdag 19:30",
  "Zaterdag 13:00",
];

/** Zo veel moeten er minstens aangekruist zijn, anders valt er niets te kiezen. */
export const MIN_MOMENTEN = 3;

/** De maximale lengte per veld. Het formulier bewaakt dezelfde grenzen. */
export const MAX = {
  naam: 80,
  email: 120,
  toelichting: 500,
} as const;

export type GesprekStatus = "wacht_op_betaling" | "betaald" | "gepland" | "gehad" | "terugbetaald";

export const STATUS_LABEL: Record<GesprekStatus, string> = {
  wacht_op_betaling: "Wacht op betaling",
  betaald: "Momenten mailen",
  gepland: "Ingepland",
  gehad: "Geweest",
  terugbetaald: "Terugbetaald",
};

export type Samenstelling = "samen" | "alleen";

export function bedragInEuro(cent: number = BEDRAG_CENT): string {
  return (cent / 100).toFixed(2).replace(".", ",");
}

/** Wat er exclusief btw op de factuur komt. */
export function bedragExclBtw(cent: number = BEDRAG_CENT): string {
  return (cent / (1 + BTW) / 100).toFixed(2).replace(".", ",");
}

/** Mollie wil het bedrag als "115.00". */
export function bedragVoorMollie(cent: number = BEDRAG_CENT): string {
  return (cent / 100).toFixed(2);
}

/** Knipt en schoont een veld uit het formulier. Leeg wordt null. */
export function veld(waarde: unknown, max: number): string | null {
  if (typeof waarde !== "string") return null;
  const schoon = waarde.trim().slice(0, max);
  return schoon.length ? schoon : null;
}
