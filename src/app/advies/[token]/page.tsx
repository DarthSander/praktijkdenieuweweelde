import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSql } from "@/lib/db";
import { hashToken } from "@/lib/advies";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

type Rij = { naam: string; vraag: string; advies: string | null; verstuurd_at: Date | null; verlopen: boolean };

export default async function AdviesLezen({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let rij: Rij | null = null;
  let misging = false;

  try {
    const sql = getSql();
    const rijen = (await sql`
      select naam, vraag, advies, verstuurd_at,
             (token_expires_at is not null and token_expires_at < now()) as verlopen
      from advies_aanvragen
      where token_hash = ${hashToken(token)}
        and status = 'verstuurd'
    `) as Rij[];
    rij = rijen[0] ?? null;
  } catch (err) {
    console.error("Kon het advies niet laden", err);
    misging = true;
  }

  const kop = "text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6";

  if (misging || !rij || rij.verlopen || !rij.advies) {
    return (
      <>
        <Navbar />
        <main className="bg-[#F5F0EB] pt-32 pb-24">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className={kop}>Deze link werkt niet meer</h1>
            <p className="text-lg text-[#5E524F] leading-relaxed">
              De link is verlopen of klopt niet. Stuur me een bericht, dan zet ik je advies opnieuw voor je klaar.
            </p>
            <p className="mt-6 text-[#5E524F]">Info@praktijkdenieuweweelde.nl</p>
            <p className="mt-8">
              <Link href="/" className="text-[#946B66] underline underline-offset-2">Naar de homepage</Link>
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const alineas = rij.advies.split(/\n{2,}/).filter((a) => a.trim());

  return (
    <>
      <Navbar />
      <main className="bg-[#F5F0EB] pt-32 pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className={kop}>Hoi {rij.naam}</h1>

          <div className="bg-[#EDE6DD] rounded-[10px_26px_10px_26px] p-5 md:p-6 mb-10">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#946B66] mb-2">Je vraag</h2>
            <p className="text-[#5E524F] whitespace-pre-wrap">{rij.vraag}</p>
          </div>

          <article className="space-y-5">
            {alineas.map((a, i) => (
              <p key={i} className="text-[#5E524F] text-lg leading-relaxed whitespace-pre-wrap">
                {a}
              </p>
            ))}
          </article>

          <div className="mt-12 pt-6 border-t border-[#D4B5B1] text-sm text-[#5E524F]/80 space-y-2">
            <p>
              Dit advies is geschreven op basis van wat jij hebt opgeschreven. Je partner kwam niet aan het woord en ik
              kon niet doorvragen.
            </p>
            <p>
              Wil je verder praten, dan kun je een afspraak maken via{" "}
              <Link href="/#contact" className="text-[#946B66] underline underline-offset-2">het contactformulier</Link>.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
