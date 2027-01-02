import Link from "next/link";
import { getSql } from "@/lib/db";
import { CATEGORY_LABELS, trafficSource, type SourceCategory } from "@/lib/traffic-source";

export const dynamic = "force-dynamic";

const PERIODES = [28, 90, 180, 365] as const;
const LABEL: Record<number, string> = {
  28: "4 weken",
  90: "3 maanden",
  180: "6 maanden",
  365: "12 maanden",
};

type Kern = {
  bezoekers: number;
  bezoeken: number;
  bezoeken_dichtbij: number;
  weergaven: number;
  seconden: number;
};
type Telling = { kind: string; aantal: number };
type LandRij = { land: string; bezoeken: number; paginas: number; seconden: number };
type PaginaRij = { path: string; weergaven: number; bezoekers: number; seconden: number; scroll: number };
type LandingRij = { landing_path: string; bezoeken: number; aanvragen: number };
type PlaatsRij = { plaats: string; bezoeken: number };
type MaandRij = { maand: string; bezoeken: number; dichtbij: number };
type MaandLead = { maand: string; aantal: number };
type BronRij = { referrer: string; utm: string; bezoeken: number };

const getal = (n: number) => n.toLocaleString("nl-NL");
const tijd = (s: number) => (s < 60 ? `${Math.round(s)} sec` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} sec`);
const deel = (a: number, b: number) => (b === 0 ? 0 : (a / b) * 100);

function Verschil({ nu, eerder }: { nu: number; eerder: number }) {
  if (eerder === 0) return <span className="text-[#C4A4A0]">geen vergelijking</span>;
  const pct = ((nu - eerder) / eerder) * 100;
  const kleur = pct > 1 ? "text-green-700" : pct < -1 ? "text-red-600" : "text-[#5E524F]/60";
  const teken = pct > 0 ? "+" : "";
  return (
    <span className={kleur}>
      {teken}
      {pct.toFixed(0)}% ten opzichte van de periode daarvoor
    </span>
  );
}

function Kaart({ label, waarde, onder }: { label: string; waarde: string; onder?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <p className="text-xs text-[#5E524F]/60">{label}</p>
      <p className="text-2xl font-semibold text-[#5E524F] mt-0.5">{waarde}</p>
      {onder && <p className="text-xs mt-1">{onder}</p>}
    </div>
  );
}

function Tabel({
  titel,
  uitleg,
  koppen,
  rijen,
}: {
  titel: string;
  uitleg?: string;
  koppen: string[];
  rijen: (string | number)[][];
}) {
  return (
    <section className="bg-white rounded-2xl shadow-sm p-4">
      <h2 className="font-semibold text-[#5E524F]">{titel}</h2>
      {uitleg && <p className="mt-1 text-sm text-[#5E524F]/70">{uitleg}</p>}
      {rijen.length === 0 ? (
        <p className="mt-3 text-sm text-[#5E524F]/60">Geen gegevens in deze periode.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-[#5E524F]/60">
                {koppen.map((k, i) => (
                  <th key={k} className={`pb-1 font-normal ${i > 0 ? "text-right" : ""}`}>
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE6DD]">
              {rijen.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td
                      key={j}
                      className={`py-1.5 ${j > 0 ? "text-right tabular-nums text-[#5E524F]/80" : "text-[#5E524F]"}`}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function RapportPagina({
  searchParams,
}: {
  searchParams: Promise<{ dagen?: string }>;
}) {
  const gevraagd = Number((await searchParams).dagen);
  const dagen = PERIODES.includes(gevraagd as (typeof PERIODES)[number]) ? gevraagd : 28;

  let nu: Kern | null = null;
  let eerder: Kern | null = null;
  let leadsNu: Telling[] = [];
  let leadsEerder: Telling[] = [];
  let landen: LandRij[] = [];
  let paginas: PaginaRij[] = [];
  let landing: LandingRij[] = [];
  let plaatsen: PlaatsRij[] = [];
  let maanden: MaandRij[] = [];
  let maandLeads: MaandLead[] = [];
  let bronnen: BronRij[] = [];
  let misging = false;

  try {
    const sql = getSql();
    const kernSql = (vanaf: number, tot: number) => sql`
      select
        count(distinct v.visitor_id)::int as bezoekers,
        count(*)::int as bezoeken,
        count(*) filter (where coalesce(v.country, '') in ('NL', 'BE'))::int as bezoeken_dichtbij,
        coalesce(sum(pv.views), 0)::int as weergaven,
        (coalesce(sum(pv.ms), 0) / 1000.0)::float as seconden
      from visits v
      left join lateral (
        select count(*)::int as views, coalesce(sum(duration_ms), 0)::bigint as ms
        from pageviews where visit_id = v.id
      ) pv on true
      where v.started_at >= now() - make_interval(days => ${vanaf})
        and v.started_at <  now() - make_interval(days => ${tot})
    `;
    const leadSql = (vanaf: number, tot: number) => sql`
      select kind, count(*)::int as aantal
      from leads
      where created_at >= now() - make_interval(days => ${vanaf})
        and created_at <  now() - make_interval(days => ${tot})
      group by kind
    `;

    const [k1, k2, l1, l2, landRijen, paginaRijen, landingRijen, plaatsRijen, maandRijen, maandLeadRijen, bronRijen] =
      await sql.transaction([
        kernSql(dagen, 0),
        kernSql(dagen * 2, dagen),
        leadSql(dagen, 0),
        leadSql(dagen * 2, dagen),
        sql`
          select coalesce(nullif(v.country, ''), 'onbekend') as land,
                 count(*)::int as bezoeken,
                 coalesce(avg(pv.views), 0)::float as paginas,
                 (coalesce(avg(pv.ms), 0) / 1000.0)::float as seconden
          from visits v
          left join lateral (
            select count(*)::int as views, coalesce(sum(duration_ms), 0)::bigint as ms
            from pageviews where visit_id = v.id
          ) pv on true
          where v.started_at > now() - make_interval(days => ${dagen})
          group by 1
          order by 2 desc
          limit 12
        `,
        sql`
          select p.path,
                 count(*)::int as weergaven,
                 count(distinct p.visitor_id)::int as bezoekers,
                 (coalesce(avg(nullif(p.duration_ms, 0)), 0) / 1000.0)::float as seconden,
                 coalesce(avg(p.max_scroll_pct), 0)::float as scroll
          from pageviews p
          where p.entered_at > now() - make_interval(days => ${dagen})
          group by 1
          order by 2 desc
          limit 15
        `,
        sql`
          select v.landing_path,
                 count(*)::int as bezoeken,
                 count(*) filter (where exists (select 1 from leads l where l.visit_id = v.id))::int as aanvragen
          from visits v
          where v.started_at > now() - make_interval(days => ${dagen})
          group by 1
          order by 2 desc
          limit 15
        `,
        sql`
          select coalesce(nullif(v.city, ''), 'onbekend') as plaats, count(*)::int as bezoeken
          from visits v
          where v.started_at > now() - make_interval(days => ${dagen})
            and coalesce(v.country, '') in ('NL', 'BE')
          group by 1
          order by 2 desc
          limit 12
        `,
        sql`
          select to_char(date_trunc('month', v.started_at at time zone 'Europe/Amsterdam'), 'YYYY-MM') as maand,
                 count(*)::int as bezoeken,
                 count(*) filter (where coalesce(v.country, '') in ('NL', 'BE'))::int as dichtbij
          from visits v
          where v.started_at > now() - make_interval(days => ${dagen})
          group by 1
          order by 1
        `,
        sql`
          select to_char(date_trunc('month', created_at at time zone 'Europe/Amsterdam'), 'YYYY-MM') as maand,
                 count(*)::int as aantal
          from leads
          where created_at > now() - make_interval(days => ${dagen})
          group by 1
        `,
        sql`
          select coalesce(nullif(v.referrer, ''), '') as referrer,
                 coalesce(nullif(v.utm_source, ''), '') as utm,
                 count(*)::int as bezoeken
          from visits v
          where v.started_at > now() - make_interval(days => ${dagen})
          group by 1, 2
        `,
      ]);

    nu = (k1 as Kern[])[0] ?? null;
    eerder = (k2 as Kern[])[0] ?? null;
    leadsNu = l1 as Telling[];
    leadsEerder = l2 as Telling[];
    landen = landRijen as LandRij[];
    paginas = paginaRijen as PaginaRij[];
    landing = landingRijen as LandingRij[];
    plaatsen = plaatsRijen as PlaatsRij[];
    maanden = maandRijen as MaandRij[];
    maandLeads = maandLeadRijen as MaandLead[];
    bronnen = bronRijen as BronRij[];
  } catch (err) {
    console.error("Kon het rapport niet samenstellen", err);
    misging = true;
  }

  const som = (r: Telling[]) => r.reduce((t, x) => t + x.aantal, 0);
  const aanvragenNu = som(leadsNu);
  const aanvragenEerder = som(leadsEerder);

  const bezoeken = nu?.bezoeken ?? 0;
  const dichtbij = nu?.bezoeken_dichtbij ?? 0;
  const veraf = bezoeken - dichtbij;

  // Herkomst samenvoegen tot de categorieën die de herkomstpagina ook gebruikt.
  const perCategorie = new Map<SourceCategory, number>();
  const perBron = new Map<string, number>();
  for (const r of bronnen) {
    const bron = trafficSource(r.referrer || null, r.utm || null);
    perCategorie.set(bron.category, (perCategorie.get(bron.category) ?? 0) + r.bezoeken);
    perBron.set(bron.label, (perBron.get(bron.label) ?? 0) + r.bezoeken);
  }

  const leadsPerMaand = new Map(maandLeads.map((m) => [m.maand, m.aantal]));
  const maandNaam = (m: string) => {
    const [j, mm] = m.split("-");
    return new Date(Number(j), Number(mm) - 1, 1).toLocaleDateString("nl-NL", { month: "long", year: "numeric" });
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">Rapport</h1>
        <p className="text-[#5E524F]/70 text-sm">
          Alles over de afgelopen {LABEL[dagen]}, naast dezelfde periode daarvoor.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {PERIODES.map((p) => (
          <Link
            key={p}
            href={`/admin/rapport?dagen=${p}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
              p === dagen ? "bg-[#946B66] text-white" : "bg-white text-[#5E524F] shadow-sm hover:bg-[#F5F0EB]"
            }`}
          >
            {LABEL[p]}
          </Link>
        ))}
      </div>

      {misging ? (
        <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-red-600">
          Het rapport kon niet worden samengesteld. Controleer DATABASE_URL.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kaart
              label="Bezoekers"
              waarde={getal(nu?.bezoekers ?? 0)}
              onder={<Verschil nu={nu?.bezoekers ?? 0} eerder={eerder?.bezoekers ?? 0} />}
            />
            <Kaart
              label="Bezoeken"
              waarde={getal(bezoeken)}
              onder={<Verschil nu={bezoeken} eerder={eerder?.bezoeken ?? 0} />}
            />
            <Kaart
              label="Paginaweergaven"
              waarde={getal(nu?.weergaven ?? 0)}
              onder={<Verschil nu={nu?.weergaven ?? 0} eerder={eerder?.weergaven ?? 0} />}
            />
            <Kaart
              label="Aanvragen"
              waarde={getal(aanvragenNu)}
              onder={<Verschil nu={aanvragenNu} eerder={aanvragenEerder} />}
            />
          </div>

          <section className="bg-white rounded-2xl shadow-sm p-4">
            <h2 className="font-semibold text-[#5E524F]">Nederland en België, en de rest</h2>
            <p className="mt-1 text-sm text-[#5E524F]/70">
              Je werkt in Tilburg en omgeving. Bezoek van ver weg kan een echte lezer zijn, maar is vaker een
              geautomatiseerde bezoeker die zich voordoet als een gewone browser. Die komt door de robotfilter heen,
              want die kijkt alleen naar wat de browser over zichzelf zegt.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F5F0EB] p-3">
                <p className="text-xs text-[#5E524F]/60">Uit Nederland en België</p>
                <p className="text-xl font-semibold text-[#5E524F]">{getal(dichtbij)}</p>
                <p className="text-xs text-[#5E524F]/60">{deel(dichtbij, bezoeken).toFixed(0)}% van alle bezoeken</p>
              </div>
              <div className="rounded-xl bg-[#F5F0EB] p-3">
                <p className="text-xs text-[#5E524F]/60">Van elders</p>
                <p className="text-xl font-semibold text-[#5E524F]">{getal(veraf)}</p>
                <p className="text-xs text-[#5E524F]/60">{deel(veraf, bezoeken).toFixed(0)}% van alle bezoeken</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-[#5E524F]/70">
              Kijk in de tabel hieronder naar de kolommen met pagina&rsquo;s en tijd. Een bezoeker die één pagina opent
              en binnen een paar seconden weg is, leest niets.
            </p>
          </section>

          <Tabel
            titel="Waar het bezoek vandaan komt"
            koppen={["Land", "Bezoeken", "Pagina's per bezoek", "Tijd per bezoek"]}
            rijen={landen.map((l) => [
              l.land,
              getal(l.bezoeken),
              l.paginas.toFixed(1),
              tijd(l.seconden),
            ])}
          />

          <Tabel
            titel="Hoe bezoekers je site vinden"
            uitleg="Direct betekent dat de browser niet doorgaf waar iemand vandaan kwam. Dat gebeurt bij een getypt adres of een bewaarde link, maar ook bij veel geautomatiseerd bezoek."
            koppen={["Herkomst", "Bezoeken", "Aandeel"]}
            rijen={[...perCategorie.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([c, n]) => [CATEGORY_LABELS[c], getal(n), `${deel(n, bezoeken).toFixed(0)}%`])}
          />

          <Tabel
            titel="Drukste pagina's"
            koppen={["Pagina", "Weergaven", "Bezoekers", "Tijd", "Gelezen"]}
            rijen={paginas.map((p) => [
              p.path,
              getal(p.weergaven),
              getal(p.bezoekers),
              tijd(p.seconden),
              `${p.scroll.toFixed(0)}%`,
            ])}
          />

          <Tabel
            titel="Waar bezoeken beginnen"
            uitleg="De eerste pagina van een bezoek, en hoeveel aanvragen daaruit zijn gekomen."
            koppen={["Eerste pagina", "Bezoeken", "Aanvragen"]}
            rijen={landing.map((l) => [l.landing_path, getal(l.bezoeken), getal(l.aanvragen)])}
          />

          <Tabel
            titel="Plaatsen in Nederland en België"
            koppen={["Plaats", "Bezoeken"]}
            rijen={plaatsen.map((p) => [p.plaats, getal(p.bezoeken)])}
          />

          <Tabel
            titel="Per maand"
            koppen={["Maand", "Bezoeken", "Waarvan dichtbij", "Aanvragen"]}
            rijen={maanden.map((m) => [
              maandNaam(m.maand),
              getal(m.bezoeken),
              getal(m.dichtbij),
              getal(leadsPerMaand.get(m.maand) ?? 0),
            ])}
          />
        </>
      )}
    </div>
  );
}
