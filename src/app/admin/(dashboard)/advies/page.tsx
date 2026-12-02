import Link from "next/link";
import { getSql } from "@/lib/db";
import { STATUS_LABEL, type AdviesStatus, bedragInEuro } from "@/lib/advies";

export const dynamic = "force-dynamic";

type Rij = {
  id: string;
  created_at: Date;
  status: AdviesStatus;
  naam: string;
  email: string;
  vraag: string;
  bedrag_cent: number;
};

const tijd = (d: Date) =>
  new Date(d).toLocaleString("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

const KLEUR: Record<AdviesStatus, string> = {
  wacht_op_betaling: "bg-[#F5F0EB] text-[#5E524F]/70",
  betaald: "bg-amber-100 text-amber-900",
  verstuurd: "bg-green-100 text-green-800",
  terugbetaald: "bg-[#EDE6DD] text-[#5E524F]/70",
};

export default async function AdviesOverzicht() {
  let rijen: Rij[] = [];
  let misging = false;
  try {
    const sql = getSql();
    // Onbetaalde aanvragen horen niet bij het werk: die laten we weg tenzij
    // ze recent zijn, zodat een afgebroken betaling niet blijft rondslingeren.
    rijen = (await sql`
      select id, created_at, status, naam, email, vraag, bedrag_cent
      from advies_aanvragen
      where status <> 'wacht_op_betaling'
         or created_at > now() - interval '2 hours'
      order by
        case status when 'betaald' then 0 else 1 end,
        created_at desc
      limit 100
    `) as Rij[];
  } catch (err) {
    console.error("Kon de adviesaanvragen niet laden", err);
    misging = true;
  }

  const teSchrijven = rijen.filter((r) => r.status === "betaald").length;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">
          Online relatieadvies
        </h1>
        <p className="text-[#5E524F]/70 text-sm">
          {teSchrijven === 0
            ? "Er staat niets te schrijven."
            : `${teSchrijven} ${teSchrijven === 1 ? "aanvraag wacht" : "aanvragen wachten"} op een advies.`}
        </p>
      </section>

      {misging ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-red-600">
          De gegevens konden niet worden geladen. Controleer DATABASE_URL en of de tabel advies_aanvragen bestaat.
        </p>
      ) : rijen.length === 0 ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-[#5E524F]/60">Nog geen aanvragen.</p>
      ) : (
        <ul className="space-y-3">
          {rijen.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/advies/${r.id}`} className="block bg-white rounded-2xl shadow-sm p-4 hover:shadow-md transition">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#5E524F]">{r.naam}</span>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${KLEUR[r.status]}`}>
                    {STATUS_LABEL[r.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#5E524F] line-clamp-2">{r.vraag}</p>
                <p className="mt-2 text-xs text-[#C4A4A0]">
                  {tijd(r.created_at)} · {r.email} · € {bedragInEuro(r.bedrag_cent)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
