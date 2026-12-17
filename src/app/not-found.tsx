import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: { absolute: "Pagina niet gevonden | Relatiepraktijk de Nieuwe Weelde" },
  robots: { index: false, follow: false },
};

/**
 * Deze pagina verschijnt bij een adres dat niet bestaat. Het lege blokje met
 * data-niet-gevonden is er voor de teller: die telt een adres dat niet bestaat
 * niet als bezoek. Zonder dat merk kwamen scanners die naar WordPress-adressen
 * zoeken in de cijfers terecht.
 */
export default function NietGevonden() {
  return (
    <>
      <span data-niet-gevonden hidden />
      <Navbar />
      <main className="bg-[#F5F0EB] pt-32 pb-24 min-h-[60vh]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-5">
            Deze pagina bestaat niet
          </h1>
          <p className="text-lg text-[#5E524F] leading-relaxed mb-8">
            Misschien klopt het adres niet meer, of is er iets verplaatst. Via onderstaande links kom je verder.
          </p>
          <ul className="space-y-2 text-[#946B66]">
            <li>
              <Link href="/" className="underline underline-offset-2">
                Naar de homepage
              </Link>
            </li>
            <li>
              <Link href="/online-relatietherapie" className="underline underline-offset-2">
                Een online gesprek van 45 minuten
              </Link>
            </li>
            <li>
              <Link href="/blog" className="underline underline-offset-2">
                Alle artikelen
              </Link>
            </li>
            <li>
              <Link href="/#contact" className="underline underline-offset-2">
                Contact opnemen
              </Link>
            </li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
