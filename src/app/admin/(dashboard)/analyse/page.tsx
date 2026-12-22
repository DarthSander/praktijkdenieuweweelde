import { getSql } from "@/lib/db";
import { formatDuration, referrerLabel, timeAgo } from "@/lib/visitor-format";
import AutoRefresh from "./AutoRefresh";

export const dynamic = "force-dynamic";

// Er is geen hartslag meer, dus "nog bezig" leiden we af uit stilte. Vijf
// minuten zonder nieuwe pagina nemen we als: waarschijnlijk nog aan het lezen.
const BEZIG_MS = 5 * 60_000;

type Bezoek = {
  id: string;
  started_at: Date;
  last_activity_at: Date;
  landing_path: string;
  current_path: string | null;
  referrer: string | null;
  utm_source: string | null;
  country: string | null;
  paginas: number;
  tijd_ms: number;
  gelezen: number | null;
  aanvraag: boolean;
};

type Cijfers = {
  now: Date;
  bezig: number;
  vandaag: number;
  weergaven_vandaag: number;
  week: number;
};

function StatCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-[#C4A4A0]">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${highlight ? "text-green-700" : "text-[#5E524F]"}`}>{value}</div>
    </div>
  );
}

export default async function AnalysePage() {
  let bezoeken: Bezoek[] = [];
  let cijfers: Cijfers | null = null;
  let loadError = false;

  try {
    const sql = getSql();
    const [cijferRijen, bezoekRijen] = await sql.transaction([
      sql`
        select
          now() as now,
          (select count(*) from visits where last_activity_at > now() - interval '5 minutes')::int as bezig,
          (select count(*) from visits
             where started_at >= (date_trunc('day', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam'))::int as vandaag,
          (select count(*) from pageviews
             where entered_at >= (date_trunc('day', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam'))::int as weergaven_vandaag,
          (select count(*) from visits where started_at > now() - interval '7 days')::int as week
      `,
      sql`
        select v.id, v.started_at, v.last_activity_at, v.landing_path, v.current_path,
               v.referrer, v.utm_source, v.country,
               (select count(*) from pageviews p where p.visit_id = v.id)::int as paginas,
               (select coalesce(sum(p.duration_ms), 0) from pageviews p where p.visit_id = v.id)::float8 as tijd_ms,
               (select round(avg(p.max_scroll_pct)) from pageviews p where p.visit_id = v.id)::int as gelezen,
               exists (select 1 from leads l where l.visit_id = v.id) as aanvraag
        from visits v
        order by v.last_activity_at desc
        limit 60
      `,
    ]);
    cijfers = (cijferRijen as Cijfers[])[0] ?? null;
    bezoeken = bezoekRijen as Bezoek[];
  } catch (err) {
    console.error("Kon analyse niet laden", err);
    loadError = true;
  }

  // "Nu" komt uit de database, zodat de weergave niet van de serverklok afhangt.
  const now = cijfers ? new Date(cijfers.now).getTime() : 0;

  return (
    <div className="space-y-8">
      <AutoRefresh seconds={15} />

      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">Bezoeken</h1>
        <p className="text-[#5E524F]/70 text-sm mb-6">
          Ververst automatisch elke 15 seconden. Je eigen bezoeken (ingelogd) tellen niet mee.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Nu bezig" value={cijfers?.bezig ?? 0} highlight={(cijfers?.bezig ?? 0) > 0} />
          <StatCard label="Bezoeken vandaag" value={cijfers?.vandaag ?? 0} />
          <StatCard label="Pagina's vandaag" value={cijfers?.weergaven_vandaag ?? 0} />
          <StatCard label="Laatste 7 dagen" value={cijfers?.week ?? 0} />
        </div>
      </section>

      <section>
        {loadError ? (
          <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-red-600">
            De gegevens konden niet worden geladen. Controleer DATABASE_URL en of het schema is aangemaakt (npm run
            db:migrate).
          </p>
        ) : bezoeken.length === 0 ? (
          <p className="bg-white rounded-2xl shadow-sm p-6 text-sm text-[#5E524F]/60">Nog geen bezoeken.</p>
        ) : (
          <ul className="space-y-3">
            {bezoeken.map((b) => {
              const bezig = now - new Date(b.last_activity_at).getTime() < BEZIG_MS;
              return (
                <li key={b.id} className="bg-white rounded-2xl shadow-sm p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-[#5E524F] truncate">{b.landing_path}</span>
                      {b.country && (
                        <span className="text-xs text-[#5E524F]/50 shrink-0">{b.country}</span>
                      )}
                      {b.aanvraag && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-[#E8D5D2] text-[#6B6866]">
                          aanvraag
                        </span>
                      )}
                    </div>
                    {bezig ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
                        Nu bezig
                      </span>
                    ) : (
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-[#F5F0EB] text-[#5E524F]/70">
                        {timeAgo(b.last_activity_at, now)}
                      </span>
                    )}
                  </div>
                  <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-sm">
                    <div className="min-w-0">
                      <dt className="text-xs text-[#C4A4A0]">Via</dt>
                      <dd className="text-[#5E524F] truncate">{referrerLabel(b.referrer, b.utm_source)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-xs text-[#C4A4A0]">{bezig ? "Nu op" : "Laatste pagina"}</dt>
                      <dd className="text-[#5E524F] truncate">{b.current_path ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#C4A4A0]">Pagina&apos;s &middot; tijd</dt>
                      <dd className="text-[#5E524F]">
                        {b.paginas} &middot; {formatDuration(b.tijd_ms)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#C4A4A0]">Gelezen</dt>
                      <dd className="text-[#5E524F]">{b.gelezen === null ? "—" : `${b.gelezen}%`}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
