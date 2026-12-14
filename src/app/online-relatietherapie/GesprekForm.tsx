"use client";

import { type FormEvent, useState } from "react";
import { ANDERS, MAX, MOMENTEN, keuzeKlopt } from "@/lib/gesprek";

const invoer =
  "w-full rounded-xl border border-[#D4B5B1] bg-white px-4 py-3 text-[#5E524F] placeholder-[#C4A4A0] focus:border-[#946B66] focus:outline-none";
const label = "block text-sm font-semibold text-[#6B6866] mb-1.5";

export default function GesprekForm({ kaal = false }: { kaal?: boolean }) {
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const [onveilig, setOnveilig] = useState<boolean | null>(null);
  const [momenten, setMomenten] = useState<string[]>([]);

  async function verstuur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bezig) return;
    if (!keuzeKlopt(momenten)) {
      setFout("Kruis minstens drie momenten aan, of geef aan dat geen van deze tijden uitkomt.");
      return;
    }
    setBezig(true);
    setFout(null);
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/gesprek/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naam: data.get("naam"),
          email: data.get("email"),
          samenstelling: data.get("samenstelling"),
          momenten,
          toelichting: data.get("toelichting"),
          onveilig: onveilig === true,
          herroeping: data.get("herroeping") === "on",
          bedrijfsnaam2: data.get("bedrijfsnaam2"),
        }),
      });
      const body = (await res.json()) as { betaalUrl?: string; error?: string };
      if (!res.ok || !body.betaalUrl) {
        setFout(body.error ?? "Het lukte niet. Probeer het zo nog eens.");
        setBezig(false);
        return;
      }
      window.location.href = body.betaalUrl;
    } catch {
      setFout("Het lukte niet. Probeer het zo nog eens.");
      setBezig(false);
    }
  }

  if (onveilig === true) {
    return (
      <div className="bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-6 md:p-8">
        <p className="text-[#5E524F] leading-relaxed">
          Als er sprake is van onveiligheid thuis, is één gesprek niet de goede plek om mee te beginnen. Bel je
          huisarts, of bij acuut gevaar 112. Veilig Thuis is dag en nacht bereikbaar op 0800 2000.
        </p>
        <button
          type="button"
          onClick={() => setOnveilig(null)}
          className="mt-4 text-sm text-[#946B66] underline underline-offset-2"
        >
          Terug naar het formulier
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={verstuur}
      className={
        kaal
          ? "space-y-5"
          : "bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-6 md:p-8 space-y-5"
      }
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="bedrijfsnaam2">Bedrijfsnaam</label>
        <input id="bedrijfsnaam2" name="bedrijfsnaam2" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="naam">Je naam</label>
          <input id="naam" name="naam" required maxLength={MAX.naam} className={invoer} />
        </div>
        <div>
          <label className={label} htmlFor="email">Je e-mailadres</label>
          <input id="email" name="email" type="email" required maxLength={MAX.email} className={invoer} />
          <p className="mt-1.5 text-xs text-[#5E524F]/70">Hierop stuur ik de data en het vragenformulier.</p>
        </div>
      </div>

      <fieldset>
        <legend className={label}>Sluit je samen of alleen aan?</legend>
        <div className="flex flex-wrap gap-5 text-[#5E524F]">
          <label className="flex items-center gap-2">
            <input type="radio" name="samenstelling" value="samen" required /> Samen
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="samenstelling" value="alleen" /> Alleen
          </label>
        </div>
      </fieldset>

      <div>
        <label className={label} htmlFor="toelichting">Waar wil je het over hebben? (mag kort)</label>
        <textarea id="toelichting" name="toelichting" rows={3} maxLength={MAX.toelichting} className={invoer} />
      </div>

      <fieldset>
        <legend className={label}>Welke momenten passen ongeveer? Kruis er minstens drie aan.</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[...MOMENTEN, ANDERS].map((moment) => (
            <label
              key={moment}
              className={`flex items-center gap-2 text-[#5E524F] ${moment === ANDERS ? "sm:col-span-2 mt-1" : ""}`}
            >
              <input
                type="checkbox"
                checked={momenten.includes(moment)}
                onChange={(e) =>
                  setMomenten((vorige) =>
                    e.target.checked ? [...vorige, moment] : vorige.filter((x) => x !== moment),
                  )
                }
              />
              {moment}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-[#5E524F]/70">
          Dit is een indicatie. Komt geen van deze tijden uit, kruis dan de laatste optie aan; dan stemmen we samen
          af wat wel kan.
        </p>
      </fieldset>

      <fieldset>
        <legend className={label}>Is er bij jullie thuis sprake van onveiligheid?</legend>
        <div className="flex flex-wrap gap-5 text-[#5E524F]">
          <label className="flex items-center gap-2">
            <input type="radio" name="veilig" required onChange={() => setOnveilig(false)} /> Nee
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="veilig" onChange={() => setOnveilig(true)} /> Ja
          </label>
        </div>
      </fieldset>

      <label className="flex gap-3 items-start text-sm text-[#5E524F]">
        <input type="checkbox" name="herroeping" required className="mt-1" />
        <span>
          Ik wil dat de afspraak binnen veertien dagen kan plaatsvinden en begrijp dat mijn herroepingsrecht vervalt
          zodra het gesprek heeft plaatsgevonden.
        </span>
      </label>

      {fout && <p className="text-sm text-[#946B66]">{fout}</p>}

      <button type="submit" disabled={bezig} className="btn-primary px-8 py-4 font-semibold w-full sm:w-auto disabled:opacity-60">
        {bezig ? "Een moment…" : "Naar betalen"}
      </button>
    </form>
  );
}
