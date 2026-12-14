"use client";

// De bewegende onderdelen van deze pagina. Alles kijkt eerst of het systeem om
// minder beweging vraagt; dan blijft alles gewoon staan waar het staat.
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./pagina.module.css";

function rustigerGewenst(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Het beeld in de hero schuift iets trager mee dan de pagina. */
export function HeroBeeld({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (rustigerGewenst()) return;
    const el = ref.current;
    if (!el) return;
    let bezig = false;
    function stap() {
      bezig = false;
      const y = window.scrollY;
      // Hoogstens 90 pixels, zodat het beeld binnen zijn kader blijft.
      const verschuif = Math.min(y * 0.25, 90);
      el?.style.setProperty("--verschuif", `${verschuif}px`);
    }
    function opScroll() {
      if (bezig) return;
      bezig = true;
      requestAnimationFrame(stap);
    }
    stap();
    window.addEventListener("scroll", opScroll, { passive: true });
    return () => window.removeEventListener("scroll", opScroll);
  }, []);

  return (
    <div
      ref={ref}
      className={styles.heroBeeld}
      role="img"
      aria-label={alt}
      style={{ backgroundImage: `url(${src})` }}
    />
  );
}

/** Komt rustig in beeld zodra het in zicht scrollt. */
export function Komt({
  children,
  vertraging = 0,
  className = "",
}: {
  children: ReactNode;
  vertraging?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [binnen, setBinnen] = useState(false);

  useEffect(() => {
    if (rustigerGewenst()) {
      setBinnen(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const kijker = new IntersectionObserver(
      ([stukje]) => {
        if (stukje.isIntersecting) {
          setBinnen(true);
          kijker.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.1 },
    );
    kijker.observe(el);
    return () => kijker.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.komt} ${binnen ? styles.komtBinnen : ""} ${className}`}
      style={{ transitionDelay: `${vertraging}ms` }}
    >
      {children}
    </div>
  );
}

/** De lijn langs de stappen vult zich naarmate je erlangs scrollt. */
export function Stappen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (rustigerGewenst()) {
      ref.current?.style.setProperty("--gevuld", "100%");
      return;
    }
    const el = ref.current;
    if (!el) return;
    let bezig = false;
    function stap() {
      bezig = false;
      if (!el) return;
      const vak = el.getBoundingClientRect();
      const hoogte = window.innerHeight;
      // Van het moment dat de lijst halverwege het scherm komt tot hij eruit loopt.
      const deel = (hoogte * 0.75 - vak.top) / (vak.height + hoogte * 0.2);
      const pct = Math.max(0, Math.min(1, deel)) * 100;
      el.style.setProperty("--gevuld", `${pct}%`);
    }
    function opScroll() {
      if (bezig) return;
      bezig = true;
      requestAnimationFrame(stap);
    }
    stap();
    window.addEventListener("scroll", opScroll, { passive: true });
    window.addEventListener("resize", opScroll);
    return () => {
      window.removeEventListener("scroll", opScroll);
      window.removeEventListener("resize", opScroll);
    };
  }, []);

  return (
    <ol ref={ref} className={styles.stappen} style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {children}
    </ol>
  );
}
