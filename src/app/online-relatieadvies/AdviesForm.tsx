"use client";

import { type FormEvent, useState } from "react";
import { MAX } from "@/lib/advies";

const invoer =
  "w-full rounded-xl border border-[#D4B5B1] bg-white px-4 py-3 text-[#5E524F] placeholder-[#C4A4A0] focus:border-[#946B66] focus:outline-none";
const label = "block text-sm font-semibold text-[#6B6866] mb-1.5";

export default function AdviesForm() {
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const [onveilig, setOnveilig] = useState<boolean | null>(null);

  async function verstuur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bezig) return;
    setBezig(true);
    setFout(null);
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/advies/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naam: data.get("naam"),
          email: data.get("email"),
          situatie: data.get("situatie"),
          hoelang: data.get("hoelang"),
          geprobeerd: data.get("geprobeerd"),
          vraag: data.get("vraag"),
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
      <div className="bg-white border border-[#D4B5B1] rounded-[10px_26px_10px_26px] p-6 md:p-8">
        <h3 className="font-[family-name:var(--font-playfair)] text-xl text-[#6B6866] mb-3">
          Dan is dit niet de goede plek
        </h3>
        <p className="text-[#5E524F] leading-relaxed">
          Neem contact op met je huisarts, ook buiten kantooruren via de huisartsenpost. Je kunt ook bellen met 113
          Zelfmoordpreventie op <a href="tel:08000113" className="text-[#946B66] underline underline-offset-2">0800 0113</a>.
          Ik wil je hier niet mee laten zitten, maar een geschreven antwoord over vijf dagen helpt je nu niet.
        </p>
        <button
          type="button"
          onClick={() => setOnveilig(null)}
          className="mt-5 text-sm text-[#946B66] underline underline-offset-2"
        >
          Terug naar het formulier
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={verstuur} className="bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-6 md:p-8 space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="bedrijfsnaam2">Bedrijfsnaam</label>
        <input id="bedrijfsnaam2" name="bedrijfsnaam2" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className={label} htmlFor="naam">Je naam</label>
          <input id="naam" name="naam" required maxLength={MAX.naam} className={invoer} autoComplete="name" />
        </div>
        <div>
          <label className={label} htmlFor="email">Je e-mailadres</label>
          <input id="email" name="email" type="email" required maxLength={MAX.email} className={invoer} autoComplete="email" />
          <p className="text-xs text-[#C4A4A0] mt-1.5">Hier stuur ik het bericht naartoe dat je advies klaarstaat.</p>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="situatie">Wat speelt er?</label>
        <textarea id="situatie" name="situatie" required rows={7} maxLength={MAX.situatie} className={invoer} />
        <p className="text-xs text-[#C4A4A0] mt-1.5">Beschrijf de situatie. Maximaal {MAX.situatie} tekens.</p>
      </div>

      <div>
        <label className={label} htmlFor="hoelang">Hoe lang speelt dit al?</label>
        <input id="hoelang" name="hoelang" maxLength={MAX.hoelang} className={invoer} />
      </div>

      <div>
        <label className={label} htmlFor="geprobeerd">Wat heb je zelf al geprobeerd?</label>
        <textarea id="geprobeerd" name="geprobeerd" rows={3} maxLength={MAX.geprobeerd} className={invoer} />
        <p className="text-xs text-[#C4A4A0] mt-1.5">Maximaal {MAX.geprobeerd} tekens.</p>
      </div>

      <div>
        <label className={label} htmlFor="vraag">Wat wil je van mij weten?</label>
        <textarea id="vraag" name="vraag" required rows={3} maxLength={MAX.vraag} className={invoer} />
        <p className="text-xs text-[#C4A4A0] mt-1.5">
          Eén vraag. Dit is waar ik antwoord op geef. Maximaal {MAX.vraag} tekens.
        </p>
      </div>

      <fieldset className="border-t border-[#EDE6DD] pt-5">
        <legend className={label}>
          Is er sprake van onveiligheid, geweld of gedachten om jezelf iets aan te doen?
        </legend>
        <div className="flex gap-6 mt-2">
          <label className="flex items-center gap-2 text-[#5E524F]">
            <input type="radio" name="onveilig" required onChange={() => setOnveilig(true)} /> Ja
          </label>
          <label className="flex items-center gap-2 text-[#5E524F]">
            <input type="radio" name="onveilig" required onChange={() => setOnveilig(false)} /> Nee
          </label>
        </div>
      </fieldset>

      <label className="flex gap-3 items-start text-sm text-[#5E524F]">
        <input type="checkbox" name="voorwaarden" required className="mt-1" />
        <span>
          Ik ga akkoord met de{" "}
          <a href="/algemene-voorwaarden" className="text-[#946B66] underline underline-offset-2">algemene voorwaarden</a>{" "}
          en de{" "}
          <a href="/privacyverklaring" className="text-[#946B66] underline underline-offset-2">privacyverklaring</a>.
        </span>
      </label>

      <label className="flex gap-3 items-start text-sm text-[#5E524F]">
        <input type="checkbox" name="herroeping" required className="mt-1" />
        <span>
          Ik wil dat je direct met mijn advies begint. Ik weet dat ik mijn herroepingsrecht verlies zodra het advies
          geleverd is.
        </span>
      </label>

      {fout && <p className="text-sm text-[#946B66]">{fout}</p>}

      <button type="submit" disabled={bezig} className="btn-primary px-8 py-4 font-semibold w-full sm:w-auto disabled:opacity-60">
        {bezig ? "Een moment" : "Doorgaan naar betalen"}
      </button>
    </form>
  );
}
