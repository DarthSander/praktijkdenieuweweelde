"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdviesEditor({ id, begin, verstuurd }: { id: string; begin: string; verstuurd: boolean }) {
  const router = useRouter();
  const [tekst, setTekst] = useState(begin);
  const [bezig, setBezig] = useState<"" | "bewaren" | "versturen">("");
  const [bericht, setBericht] = useState<string | null>(null);

  async function doe(actie: "bewaren" | "versturen") {
    if (actie === "versturen" && !window.confirm("Het advies nu naar de klant sturen?")) return;
    setBezig(actie);
    setBericht(null);
    try {
      const res = await fetch("/api/admin/advies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, advies: tekst, actie }),
      });
      const body = (await res.json()) as { ok?: boolean; error?: string; link?: string };
      if (!res.ok) {
        setBericht(body.error ?? "Het lukte niet.");
      } else {
        setBericht(actie === "bewaren" ? "Bewaard." : "Verstuurd. De klant heeft een bericht gekregen.");
        router.refresh();
      }
    } catch {
      setBericht("Het lukte niet.");
    } finally {
      setBezig("");
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <label htmlFor="advies" className="block text-sm font-semibold text-[#5E524F] mb-2">
        Je advies
      </label>
      <textarea
        id="advies"
        value={tekst}
        onChange={(e) => setTekst(e.target.value)}
        rows={18}
        className="w-full rounded-xl border border-[#D4B5B1] p-4 text-[#5E524F] focus:border-[#946B66] focus:outline-none"
        placeholder="Schrijf hier het antwoord op de vraag."
      />
      <p className="text-xs text-[#C4A4A0] mt-2">
        Een lege regel tussen twee stukken tekst wordt een nieuwe alinea op de pagina die de klant ziet.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          onClick={() => doe("bewaren")}
          disabled={bezig !== ""}
          className="px-5 py-2.5 rounded-full text-sm font-semibold border-2 border-[#D4B5B1] text-[#946B66] hover:bg-[#F5F0EB] transition disabled:opacity-50"
        >
          {bezig === "bewaren" ? "Bezig" : "Bewaren"}
        </button>
        <button
          onClick={() => doe("versturen")}
          disabled={bezig !== "" || !tekst.trim()}
          className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[#946B66] text-white hover:bg-[#7A5955] transition disabled:opacity-50"
        >
          {bezig === "versturen" ? "Bezig" : verstuurd ? "Opnieuw versturen" : "Versturen"}
        </button>
      </div>

      {bericht && <p className="mt-3 text-sm text-[#5E524F]">{bericht}</p>}
    </div>
  );
}
