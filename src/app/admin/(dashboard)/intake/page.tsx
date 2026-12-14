import Link from "next/link";
import { getSql } from "@/lib/db";
import InviteForm from "./InviteForm";

export const dynamic = "force-dynamic";

type InviteListRow = {
  id: string;
  created_at: Date;
  client_name: string | null;
  client_email: string;
  expires_at: Date;
  used_at: Date | null;
  submission_id: string | null;
  kort: boolean;
};

function statusLabel(
  row: InviteListRow,
  submissionStatus?: string
): { text: string; className: string } {
  if (row.used_at) {
    if (submissionStatus === "archived")
      return { text: "Gearchiveerd", className: "bg-gray-200 text-gray-600" };
    return { text: "Ingevuld", className: "bg-green-100 text-green-800" };
  }
  if (new Date(row.expires_at).getTime() <= Date.now())
    return { text: "Verlopen", className: "bg-gray-200 text-gray-600" };
  return { text: "Verstuurd", className: "bg-amber-100 text-amber-800" };
}

export default async function AdminIntakePage() {
  let invites: InviteListRow[] = [];
  const submissionStatus = new Map<string, string>();
  try {
    const sql = getSql();
    invites = (await sql`
      select id, created_at, client_name, client_email, expires_at, used_at, submission_id, kort
      from intake_invites
      order by created_at desc
      limit 25
    `) as InviteListRow[];

    // Status van de bijbehorende inzendingen ophalen (voor "Gearchiveerd").
    const ids = invites
      .map((r) => r.submission_id)
      .filter((v): v is string => Boolean(v));
    if (ids.length) {
      const subs = (await sql`
        select id, status from intake_submissions where id = any(${ids}::uuid[])
      `) as { id: string; status: string }[];
      for (const s of subs) submissionStatus.set(s.id, s.status);
    }
  } catch (err) {
    console.error("Kon uitnodigingen niet laden", err);
  }

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold text-[#5E524F] mb-1">
          Intake-link versturen
        </h1>
        <p className="text-[#5E524F]/70 text-sm mb-6">
          Vul de gegevens van de klant in. Ze ontvangen een persoonlijke link naar
          het intake-formulier.
        </p>
        <div className="bg-white rounded-2xl shadow-sm p-6 max-w-lg">
          <InviteForm />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-[#5E524F] mb-4">
          Recente uitnodigingen
        </h2>
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {invites.length === 0 ? (
            <p className="text-[#5E524F]/60 text-sm p-6">Nog geen uitnodigingen.</p>
          ) : (
            <>
              {/* Op een telefoon valt een tabel buiten beeld, en juist de status
                  en de link naar de inzending staan in de laatste kolommen.
                  Daar dus kaarten onder elkaar. */}
              <ul className="md:hidden divide-y divide-[#F5F0EB]">
                {invites.map((row) => {
                  const s = statusLabel(
                    row,
                    row.submission_id
                      ? submissionStatus.get(row.submission_id)
                      : undefined
                  );
                  return (
                    <li key={row.id} className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[#5E524F] font-medium">
                          {row.client_name || "—"}
                          {row.kort && (
                            <span className="ml-2 text-xs font-normal text-[#946B66]">korte vragenlijst</span>
                          )}
                        </p>
                        <p className="text-[#5E524F]/70 text-sm break-all">
                          {row.client_email}
                        </p>
                        <p className="text-[#5E524F]/50 text-xs mt-1">
                          {new Date(row.created_at).toLocaleDateString("nl-NL")}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-none">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${s.className}`}>
                          {s.text}
                        </span>
                        {row.used_at && row.submission_id && (
                          <Link
                            href={`/admin/intake/${row.submission_id}`}
                            className="text-[#946B66] font-medium text-sm whitespace-nowrap"
                          >
                            Bekijken →
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <table className="hidden md:table w-full text-sm">
                <thead>
                  <tr className="text-left text-[#5E524F]/60 border-b border-[#EDE6DD]">
                    <th className="px-4 py-3 font-medium">Naam</th>
                    <th className="px-4 py-3 font-medium">E-mail</th>
                    <th className="px-4 py-3 font-medium">Verstuurd</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {invites.map((row) => {
                    const s = statusLabel(
                      row,
                      row.submission_id
                        ? submissionStatus.get(row.submission_id)
                        : undefined
                    );
                    return (
                      <tr key={row.id} className="border-b border-[#F5F0EB] last:border-0">
                        <td className="px-4 py-3 text-[#5E524F]">
                          {row.client_name || "—"}
                          {row.kort && (
                            <span className="ml-2 text-xs text-[#946B66]">korte vragenlijst</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#5E524F]">{row.client_email}</td>
                        <td className="px-4 py-3 text-[#5E524F]/70">
                          {new Date(row.created_at).toLocaleDateString("nl-NL")}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${s.className}`}>
                            {s.text}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {row.used_at && row.submission_id ? (
                            <Link
                              href={`/admin/intake/${row.submission_id}`}
                              className="text-[#946B66] font-medium hover:underline whitespace-nowrap"
                            >
                              Bekijken →
                            </Link>
                          ) : (
                            <span className="text-[#5E524F]/30">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
