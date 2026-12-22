"use client";

/**
 * Lichte bezoekersteller. Meet wat er binnen één bezoek gebeurt, zonder
 * iemand over bezoeken heen te volgen:
 *
 *   - het kenmerk staat in sessionStorage en verdwijnt zodra de browser dicht
 *     gaat, dus een bezoek van morgen is een nieuw bezoek en is niet aan dit
 *     bezoek te koppelen;
 *   - per pagina wordt bijgehouden hoe lang iemand bleef en hoe ver hij las;
 *   - de server bewaart geen IP-adres en geen plaatsnaam, alleen het land, en
 *     niets over het apparaat of de browser.
 *
 * Daarmee blijft dit analytisch met geringe gevolgen voor de privacy, en is er
 * geen toestemming vooraf nodig. Wie hier een kenmerk aan toevoegt dat de
 * browser overleeft, of de gegevens naar een ander bedrijf stuurt, heeft die
 * toestemming wél nodig.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const SLEUTEL = "pnw_bezoek";

/** Eén kenmerk per bezoek. Leeft alleen zolang het tabblad open is. */
function bezoekId(): string | null {
  try {
    let id = sessionStorage.getItem(SLEUTEL);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SLEUTEL, id);
    }
    return id;
  } catch {
    return null;
  }
}

function meetbaar(pad: string): boolean {
  // Een adres dat niet bestaat is geen bezoek. De 404-pagina laat dat weten
  // met een leeg merkje, want scanners die naar WordPress-adressen zoeken
  // kwamen anders gewoon in de cijfers terecht.
  if (typeof document !== "undefined" && document.querySelector("[data-niet-gevonden]")) return false;
  return !pad.startsWith("/admin") && !pad.startsWith("/api") && !pad.startsWith("/intake/") && !pad.startsWith("/advies/");
}

async function meld(data: Record<string, unknown>): Promise<void> {
  try {
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      keepalive: true,
    });
  } catch {
    // Meten mag nooit in de weg zitten.
  }
}

/**
 * Hetzelfde, maar voor het moment dat de pagina verdwijnt. Een gewone fetch
 * wordt dan vaak afgebroken; sendBeacon is er juist voor gemaakt en loopt door
 * nadat het tabblad weg is.
 */
function meldBijVertrek(data: Record<string, unknown>): void {
  const body = JSON.stringify(data);
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      return;
    }
  } catch {
    // Dan maar via de gewone weg.
  }
  void meld(data);
}

/** Meldt een verstuurd formulier, zodat zichtbaar wordt wat tot een aanvraag leidt. */
export function reportLead(kind: "contact" | "intake"): void {
  const bezoek = bezoekId();
  if (!bezoek) return;
  void meld({ type: "lead", bezoek, kind, path: window.location.pathname });
}

/** Hoe ver er op dit moment gelezen is, als percentage van de pagina. */
function scrollPct(): number {
  const h = document.documentElement;
  const hoogte = h.scrollHeight - h.clientHeight;
  if (hoogte <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round(((window.scrollY || 0) / hoogte) * 100)));
}

export default function Teller() {
  const pad = usePathname();
  const vorige = useRef<string | null>(null);

  useEffect(() => {
    if (!pad || !meetbaar(pad) || vorige.current === pad) return;
    vorige.current = pad;
    const bezoek = bezoekId();
    if (!bezoek) return;

    const weergave = crypto.randomUUID();
    const begin = Date.now();
    let diepste = scrollPct();
    let gestuurd = false;

    void meld({
      type: "pageview",
      bezoek,
      weergave,
      path: pad,
      title: document.title.slice(0, 200),
      referrer: document.referrer || null,
      zoekreeks: window.location.search.slice(0, 300),
    });

    const bijScroll = () => {
      const p = scrollPct();
      if (p > diepste) diepste = p;
    };
    window.addEventListener("scroll", bijScroll, { passive: true });

    /**
     * Eén afsluitend bericht per pagina. Browsers geven bij het wegklikken geen
     * tweede kans, dus dit gaat ook af bij het verbergen van het tabblad.
     */
    const afsluiten = () => {
      if (gestuurd) return;
      gestuurd = true;
      window.removeEventListener("scroll", bijScroll);
      meldBijVertrek({
        type: "einde",
        bezoek,
        weergave,
        duur: Math.min(Date.now() - begin, 30 * 60_000),
        scroll: diepste,
      });
    };
    const bijVerbergen = () => {
      if (document.visibilityState === "hidden") afsluiten();
    };
    document.addEventListener("visibilitychange", bijVerbergen);
    window.addEventListener("pagehide", afsluiten);

    return () => {
      document.removeEventListener("visibilitychange", bijVerbergen);
      window.removeEventListener("pagehide", afsluiten);
      afsluiten();
    };
  }, [pad]);

  return null;
}
