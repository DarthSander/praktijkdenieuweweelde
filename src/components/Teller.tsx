"use client";

/**
 * Lichte bezoekersteller. Telt paginaweergaven zonder iemand te volgen:
 *
 *   - het kenmerk staat in sessionStorage en verdwijnt zodra de browser dicht
 *     gaat, dus een bezoek van morgen is een nieuw bezoek;
 *   - er wordt niets bijgehouden over hoe lang of hoe ver iemand leest;
 *   - de server bewaart geen IP-adres en geen plaatsnaam, alleen het land.
 *
 * Daarmee valt dit onder de uitzondering voor analytische gegevens met
 * geringe gevolgen voor de privacy, en is er geen toestemming vooraf nodig.
 * Wie dit uitbreidt met een vast kenmerk of met leesgedrag, heeft die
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

/** Meldt een verstuurd formulier, zodat zichtbaar wordt wat tot een aanvraag leidt. */
export function reportLead(kind: "contact" | "intake"): void {
  const bezoek = bezoekId();
  if (!bezoek) return;
  void meld({ type: "lead", bezoek, kind, path: window.location.pathname });
}

export default function Teller() {
  const pad = usePathname();
  const vorige = useRef<string | null>(null);

  useEffect(() => {
    if (!pad || !meetbaar(pad) || vorige.current === pad) return;
    vorige.current = pad;
    const bezoek = bezoekId();
    if (!bezoek) return;
    void meld({
      type: "pageview",
      bezoek,
      path: pad,
      title: document.title.slice(0, 200),
      referrer: document.referrer || null,
      zoekreeks: window.location.search.slice(0, 300),
    });
  }, [pad]);

  return null;
}
