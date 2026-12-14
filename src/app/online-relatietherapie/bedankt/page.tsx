import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSql } from "@/lib/db";
import { markeerBetaald } from "@/lib/gesprek-server";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/**
 * De pagina waar Mollie de bezoeker naartoe stuurt. Mollie meldt de betaling
 * normaal via de webhook, maar die komt soms later of helemaal niet aan.
 * Daarom controleren we hier nog een keer.
 */
export default async function Bedankt({
  searchParams,
}: {
  searchParams: Promise<{ boeking?: string }>;
}) {
  const { boeking } = await searchParams;
  let status = "onbekend";

  if (boeking) {
    try {
      const sql = getSql();
      const rijen = (await sql`
        select status, mollie_id from gesprek_boekingen where id = ${boeking}
      `) as { status: string; mollie_id: string | null }[];
      const rij = rijen[0];
      if (rij) {
        status = rij.status;
        if (rij.status === "wacht_op_betaling" && rij.mollie_id) {
          const uitkomst = await markeerBetaald(rij.mollie_id);
          if (uitkomst === "betaald") status = "betaald";
        }
      }
    } catch (err) {
      console.error("Kon de stand van de boeking niet lezen", err);
    }
  }

  const gelukt = status === "betaald" || status === "gepland" || status === "gehad";

  return (
    <>
      <Navbar />
      <main className="bg-[#F5F0EB] pt-32 pb-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6">
            {gelukt ? "Je afspraak is betaald" : "De betaling is nog niet rond"}
          </h1>
          {gelukt ? (
            <p className="text-lg text-[#5E524F] leading-relaxed">
              Dank je wel. Ik mail je twee of drie momenten, meestal binnen één werkdag en uiterlijk binnen twee, op
              het adres dat je opgaf. Voor de afspraak krijg je nog een korte vragenlijst.
            </p>
          ) : (
            <p className="text-lg text-[#5E524F] leading-relaxed">
              Er is nog niet betaald, of je bank is er nog mee bezig. Duurt het langer dan een paar minuten, probeer
              het dan opnieuw. Er wordt niets in rekening gebracht zolang de betaling niet rond is.
            </p>
          )}
          <p className="mt-8">
            <Link href="/" className="text-[#946B66] underline underline-offset-2">
              Terug naar de homepage
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
