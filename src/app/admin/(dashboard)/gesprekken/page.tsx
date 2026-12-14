import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { STATUS_LABEL, type GesprekStatus, bedragInEuro } from "@/lib/gesprek";

export const dynamic = "force-dynamic";

type Rij = {
  id: string;
  created_at: Date;
  status: GesprekStatus;
  naam: string;
  email: string;
  samenstelling: "samen" | "alleen";
  toelichting: string | null;
  momenten: string[] | null;
  vragenlijst_verstuurd_at: Date | null;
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

const KLEUR: Record<GesprekStatus, string> = {
  wacht_op_betaling: "bg-[#F5F0EB] text-[#5E524F]/70",
  betaald: "bg-amber-100 text-amber-900",
  gepland: "bg-sky-100 text-sky-900",
  gehad: "bg-green-100 text-green-800",
  terugbetaald: "bg-[#EDE6DD] text-[#5E524F]/70",
};

/** Zet een boeking een stap verder. Alleen vooruit, nooit terug. */
async function zetStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  const naar = String(formData.get("naar") ?? "");
  if (!id || (naar !== "gepland" && naar !== "gehad")) return;
  const vanaf = naar === "gepland" ? "betaald" : "gepland";
  const sql = getSql();
  await sql`
    update gesprek_boekingen set status = ${naar}
     where id = ${id} and status = ${vanaf}
  `;
  revalidatePath("/admin/gesprekken");
}

export default async function GesprekkenOverzicht() {
  let rijen: Rij[] = [];
  let misging = false;
  try {
    const sql = getSql();
    rijen = (await sql`
      select id, created_at, status, naam, email, samenstelling, toelichting, momenten, vragenlijst_verstuurd_at, bedrag_cent
      from gesprek_boekingen
      where status <> 'wacht_op_betaling'
         or created_at > now() - interval '2 hours'
      order by
        case status when 'betaald' then 0 when 'gepland' then 1 else 2 end,
        created_at desc
      limit 100
    `) as Rij[];
  } catch (err) {
    console.error("Kon de gespreksboekingen niet laden", err);
    misging = true;
  }

  const teMailen = rijen.filter((r) => r.status === "betaald").length;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">
          Eenmalige gesprekken
        </h1>
        <p className="text-[#5E524F]/70 text-sm">
          {teMailen === 0
            ? "Er staat niemand te wachten op momenten."
            : `${teMailen} ${teMailen === 1 ? "boeking wacht" : "boekingen wachten"} op momenten.`}
        </p>
      </section>

      {misging ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-red-600">
          De gegevens konden niet worden geladen. Controleer DATABASE_URL en of de tabel gesprek_boekingen bestaat.
        </p>
      ) : rijen.length === 0 ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-[#5E524F]/60">Nog geen boekingen.</p>
      ) : (
        <ul className="space-y-3">
          {rijen.map((r) => (
            <li key={r.id} className="bg-white rounded-2xl shadow-sm p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#5E524F]">
                  {r.naam} <span className="font-normal text-[#5E524F]/60">· {r.samenstelling}</span>
                </span>
                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${KLEUR[r.status]}`}>
                  {STATUS_LABEL[r.status]}
                </span>
              </div>
              {r.toelichting && <p className="mt-2 text-sm text-[#5E524F]">{r.toelichting}</p>}
              {r.momenten && r.momenten.length > 0 && (
                <p className="mt-2 text-sm text-[#5E524F]">
                  <span className="text-[#C4A4A0]">Kan op:</span> {r.momenten.join(" \u00b7 ")}
                </p>
              )}
              {r.status !== "wacht_op_betaling" && (
                <p className="mt-2 text-sm">
                  {r.vragenlijst_verstuurd_at ? (
                    <span className="text-green-700">
                      Vragenlijst verstuurd op {tijd(r.vragenlijst_verstuurd_at)}
                    </span>
                  ) : (
                    <span className="text-red-600">
                      Vragenlijst niet verstuurd. Stuur hem met de hand via Intake, met het vinkje
                      &#8220;Korte vragenlijst&#8221;.
                    </span>
                  )}
                </p>
              )}
              <p className="mt-2 text-xs text-[#C4A4A0]">
                {tijd(r.created_at)} · {r.email} · € {bedragInEuro(r.bedrag_cent)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${r.email}?subject=${encodeURIComponent("Een moment voor ons gesprek")}`}
                  className="text-sm text-[#946B66] underline underline-offset-2"
                >
                  Momenten mailen
                </a>
                {r.status === "betaald" && (
                  <form action={zetStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="naar" value="gepland" />
                    <button type="submit" className="text-sm text-[#946B66] underline underline-offset-2">
                      Ingepland
                    </button>
                  </form>
                )}
                {r.status === "gepland" && (
                  <form action={zetStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="naar" value="gehad" />
                    <button type="submit" className="text-sm text-[#946B66] underline underline-offset-2">
                      Geweest
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
