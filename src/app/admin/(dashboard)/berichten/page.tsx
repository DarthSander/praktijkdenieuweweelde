import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

type Rij = {
  id: string;
  created_at: Date;
  naam: string;
  email: string;
  telefoon: string | null;
  partner: string | null;
  bericht: string | null;
  pad: string | null;
  mail_verstuurd_at: Date | null;
  afgehandeld_at: Date | null;
};

type Aanvraag = { created_at: Date; kind: string; path: string | null };

/** Vanaf deze datum slaat de site het bericht zelf op. Daarvoor ging het
 *  rechtstreeks naar Web3Forms en bleef er hier niets van over. */
const OPSLAG_VANAF = new Date("2026-12-22T00:00:00+01:00");

const volleDatum = (d: Date) =>
  new Date(d).toLocaleString("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const tijd = (d: Date) =>
  new Date(d).toLocaleString("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Afgehandeld of toch weer niet. Alleen een vinkje, geen verwijderen. */
async function zetAfgehandeld(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  const terug = formData.get("terug") === "ja";
  if (!id) return;
  const sql = getSql();
  if (terug) {
    await sql`update contact_berichten set afgehandeld_at = null where id = ${id}`;
  } else {
    await sql`update contact_berichten set afgehandeld_at = now() where id = ${id}`;
  }
  revalidatePath("/admin/berichten");
}

export default async function BerichtenOverzicht() {
  let rijen: Rij[] = [];
  let misging = false;
  try {
    const sql = getSql();
    rijen = (await sql`
      select id, created_at, naam, email, telefoon, partner, bericht, pad,
             mail_verstuurd_at, afgehandeld_at
      from contact_berichten
      order by afgehandeld_at nulls first, created_at desc
      limit 100
    `) as Rij[];
  } catch (err) {
    console.error("Kon de contactberichten niet laden", err);
    misging = true;
  }

  // Elke aangenomen aanvraag staat geregistreerd, ook die van voor de opslag.
  // Daar hebben we geen tekst van, maar wel het bestaan en het tijdstip.
  let aanvragen: Aanvraag[] = [];
  try {
    const sql = getSql();
    aanvragen = (await sql`
      select created_at, kind, path
      from leads
      where created_at > now() - interval '12 months'
      order by created_at desc
      limit 400
    `) as Aanvraag[];
  } catch (err) {
    console.error("Kon de geregistreerde aanvragen niet laden", err);
  }

  const zonderTekst = aanvragen.filter((a) => new Date(a.created_at) < OPSLAG_VANAF).length;
  const open = rijen.filter((r) => !r.afgehandeld_at).length;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">
          Contactberichten
        </h1>
        <p className="text-[#5E524F]/70 text-sm">
          {open === 0
            ? "Alles is afgehandeld."
            : `${open} ${open === 1 ? "bericht wacht" : "berichten wachten"} op antwoord.`}
        </p>
      </section>

      {misging ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-red-600">
          De gegevens konden niet worden geladen. Controleer DATABASE_URL en of de tabel contact_berichten bestaat.
        </p>
      ) : rijen.length === 0 ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-[#5E524F]/60">Nog geen berichten.</p>
      ) : (
        <ul className="space-y-3">
          {rijen.map((r) => (
            <li
              key={r.id}
              className={`bg-white rounded-2xl shadow-sm p-4 ${r.afgehandeld_at ? "opacity-60" : ""}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#5E524F]">
                  {r.naam}
                  {r.partner && <span className="font-normal text-[#5E524F]/60"> en {r.partner}</span>}
                </span>
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                    r.afgehandeld_at ? "bg-[#EDE6DD] text-[#5E524F]/70" : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {r.afgehandeld_at ? "Afgehandeld" : "Open"}
                </span>
              </div>

              {r.bericht && (
                <p className="mt-2 text-sm text-[#5E524F] whitespace-pre-line">{r.bericht}</p>
              )}

              <p className="mt-2 text-sm">
                {r.mail_verstuurd_at ? (
                  <span className="text-green-700">Melding gemaild op {tijd(r.mail_verstuurd_at)}</span>
                ) : (
                  <span className="text-red-600">
                    De melding is niet gemaild. Het bericht staat hier wel, dus er is niets kwijt.
                  </span>
                )}
              </p>

              <p className="mt-2 text-xs text-[#C4A4A0]">
                {tijd(r.created_at)} · {r.email}
                {r.telefoon ? ` · ${r.telefoon}` : ""}
                {r.pad ? ` · via ${r.pad}` : ""}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${r.email}?subject=${encodeURIComponent("Je bericht aan Relatiepraktijk de Nieuwe Weelde")}`}
                  className="text-sm text-[#946B66] underline underline-offset-2"
                >
                  Antwoorden
                </a>
                <form action={zetAfgehandeld}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="terug" value={r.afgehandeld_at ? "ja" : "nee"} />
                  <button type="submit" className="text-sm text-[#946B66] underline underline-offset-2">
                    {r.afgehandeld_at ? "Toch weer open" : "Afgehandeld"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {aanvragen.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm p-4">
          <h2 className="font-semibold text-[#5E524F]">Geregistreerde aanvragen</h2>
          <p className="mt-1 text-sm text-[#5E524F]/70">
            {aanvragen.length} keer heeft het formulier in de afgelopen twaalf maanden een aanvraag
            aangenomen.{" "}
            {zonderTekst > 0
              ? `Van ${zonderTekst} daarvan is alleen deze regel bewaard: tot 22 december ging de tekst rechtstreeks naar Web3Forms. Staat zo'n aanvraag niet in je postvak, dan is dit alles wat er nog van is.`
              : "Van alle aanvragen staat de tekst hierboven."}
          </p>
          <ul className="mt-3 divide-y divide-[#EDE6DD] text-sm">
            {aanvragen.map((a, i) => (
              <li key={i} className="py-1.5 flex flex-wrap items-baseline gap-x-3">
                <span className="text-[#5E524F] tabular-nums">{volleDatum(a.created_at)}</span>
                <span className="text-[#5E524F]/70">
                  {a.kind === "intake" ? "intakeformulier" : "contactformulier"}
                </span>
                {a.path && <span className="text-[#C4A4A0]">via {a.path}</span>}
                {new Date(a.created_at) < OPSLAG_VANAF && (
                  <span className="text-[#C4A4A0]">geen tekst bewaard</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
