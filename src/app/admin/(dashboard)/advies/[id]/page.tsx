import Link from "next/link";
import { getSql } from "@/lib/db";
import { STATUS_LABEL, type AdviesStatus, bedragInEuro } from "@/lib/advies";
import AdviesEditor from "./AdviesEditor";

export const dynamic = "force-dynamic";

type Aanvraag = {
  id: string;
  created_at: Date;
  status: AdviesStatus;
  naam: string;
  email: string;
  situatie: string;
  hoelang: string | null;
  geprobeerd: string | null;
  vraag: string;
  bedrag_cent: number;
  betaald_at: Date | null;
  advies: string | null;
  verstuurd_at: Date | null;
  token_expires_at: Date | null;
};

const tijd = (d: Date | null) =>
  d
    ? new Date(d).toLocaleString("nl-NL", {
        timeZone: "Europe/Amsterdam",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

function Blok({ titel, tekst }: { titel: string; tekst: string | null }) {
  if (!tekst) return null;
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#C4A4A0] mb-1">{titel}</h3>
      <p className="text-[#5E524F] whitespace-pre-wrap">{tekst}</p>
    </div>
  );
}

export default async function AdviesDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let a: Aanvraag | null = null;
  try {
    const sql = getSql();
    const rijen = (await sql`
      select id, created_at, status, naam, email, situatie, hoelang, geprobeerd, vraag,
             bedrag_cent, betaald_at, advies, verstuurd_at, token_expires_at
      from advies_aanvragen where id = ${id}
    `) as Aanvraag[];
    a = rijen[0] ?? null;
  } catch (err) {
    console.error("Kon de aanvraag niet laden", err);
  }

  if (!a) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F]">Aanvraag</h1>
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-[#5E524F]/60">
          Deze aanvraag bestaat niet, of de gegevens konden niet worden geladen.
        </p>
        <Link href="/admin/advies" className="text-sm text-[#946B66] underline underline-offset-2">
          Terug naar het overzicht
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/advies" className="text-sm text-[#946B66] underline underline-offset-2">
          Terug naar het overzicht
        </Link>
        <h1 className="mt-2 text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F]">{a.naam}</h1>
        <p className="text-sm text-[#5E524F]/70">
          {a.email} · {STATUS_LABEL[a.status]} · € {bedragInEuro(a.bedrag_cent)}
        </p>
        <p className="text-xs text-[#C4A4A0] mt-1">
          Aangevraagd {tijd(a.created_at)}
          {a.betaald_at && ` · betaald ${tijd(a.betaald_at)}`}
          {a.verstuurd_at && ` · verstuurd ${tijd(a.verstuurd_at)}`}
          {a.token_expires_at && ` · link werkt tot ${tijd(a.token_expires_at)}`}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
        <Blok titel="Wat speelt er" tekst={a.situatie} />
        <Blok titel="Hoe lang al" tekst={a.hoelang} />
        <Blok titel="Zelf al geprobeerd" tekst={a.geprobeerd} />
        <div className="border-t border-[#EDE6DD] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#C4A4A0] mb-1">De vraag</h3>
          <p className="text-[#5E524F] font-semibold whitespace-pre-wrap">{a.vraag}</p>
        </div>
      </div>

      {a.status === "wacht_op_betaling" ? (
        <p className="bg-white rounded-2xl shadow-sm p-5 text-sm text-[#5E524F]/70">
          Er is nog niet betaald. Zodra Mollie de betaling bevestigt verschijnt hier het veld om je advies te
          schrijven.
        </p>
      ) : (
        <AdviesEditor id={a.id} begin={a.advies ?? ""} verstuurd={a.status === "verstuurd"} />
      )}
    </div>
  );
}
