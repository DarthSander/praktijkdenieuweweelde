import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdviesForm from "./AdviesForm";
import { WERKDAGEN, bedragInEuro } from "@/lib/advies";

// Bewust zonder plaatsnaam: deze dienst is niet aan Tilburg gebonden en moet
// in heel Nederland en Vlaanderen gevonden kunnen worden.
export const metadata: Metadata = {
  title: { absolute: "Online relatieadvies | Eén vraag, één uitgewerkt antwoord" },
  description:
    "Leg je vraag over je relatie voor aan een IBCT-relatietherapeut. Je krijgt binnen vijf werkdagen een uitgewerkt antwoord. € 95 inclusief btw.",
  alternates: { canonical: "https://www.praktijkdenieuweweelde.nl/online-relatieadvies" },
  // Tijdelijk uit de index terwijl de betaling nog niet is doorgeklikt.
  // Terugzetten op index: true zodra de test is geslaagd.
  robots: { index: false, follow: false },
};

const dienst = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Online relatieadvies",
  serviceType: "Relatieadvies",
  description:
    "Eénmalig schriftelijk advies op één voorgelegde vraag over je relatie, binnen vijf werkdagen.",
  provider: { "@type": "Person", name: "Eva Mulder", jobTitle: "IBCT-relatietherapeut" },
  areaServed: [
    { "@type": "Country", name: "Nederland" },
    { "@type": "Country", name: "België" },
  ],
  offers: {
    "@type": "Offer",
    price: "95.00",
    priceCurrency: "EUR",
    url: "https://www.praktijkdenieuweweelde.nl/online-relatieadvies",
  },
};

const h2 = "text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-4";

export default function OnlineRelatieadvies() {
  return (
    <>
      <Navbar />
      <main className="bg-[#F5F0EB] pt-32 pb-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-5xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6">
            Online relatieadvies
          </h1>
          <p className="text-lg text-[#5E524F] leading-relaxed mb-12">
            Soms loop je tegen iets aan in je relatie waar je een paar keer over hebt nagedacht en niet uitkomt. Je wil
            er iemand naar laten kijken, maar je zit niet te wachten op een traject. Dan kun je mij je vraag voorleggen.
            Ik lees wat je opschrijft en stuur je een uitgewerkt antwoord.
          </p>

          <section className="mb-12">
            <h2 className={h2}>Voor wie dit past</h2>
            <ul className="space-y-2 text-[#5E524F]">
              <li>Je hebt één vraag die je helder kunt opschrijven</li>
              <li>Je wil weten hoe iemand van buiten ernaar kijkt</li>
              <li>Je komt liever eerst zelf verder voordat je aan gesprekken begint</li>
            </ul>
          </section>

          <section className="mb-12 bg-[#EDE6DD] rounded-[10px_26px_10px_26px] p-6 md:p-7">
            <h2 className="text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
              Voor wie dit niet past
            </h2>
            <p className="text-[#5E524F] leading-relaxed">
              Gaat het over onveiligheid thuis, over geweld of over gedachten om jezelf iets aan te doen, dan is
              schrijven niet de goede vorm. Neem dan contact op met je huisarts. Krijg ik zo&apos;n vraag toch binnen,
              dan laat ik dat weten en betaal ik je terug.
            </p>
          </section>

          <section className="mb-12">
            <h2 className={h2}>Hoe het gaat</h2>
            <ol className="space-y-3 text-[#5E524F]">
              <li>1. Je vult het formulier in en betaalt met iDEAL.</li>
              <li>2. Ik lees je vraag en schrijf een antwoord.</li>
              <li>3. Binnen {WERKDAGEN} werkdagen krijg je een bericht dat het klaarstaat.</li>
              <li>
                4. Je opent het met een persoonlijke link. Het advies staat op mijn site en niet in je mailbox, zodat
                het niet zomaar meeleest.
              </li>
            </ol>
          </section>

          <section className="mb-12">
            <h2 className={h2}>Wat je krijgt</h2>
            <p className="text-[#5E524F] leading-relaxed">
              Een uitgeschreven antwoord op je vraag. Ik schrijf wat ik zie in wat je beschrijft, wat daarin een rol kan
              spelen en wat je zou kunnen proberen. Ik stel geen diagnose en ik spreek me niet uit over wie gelijk
              heeft.
            </p>
          </section>

          <section className="mb-12">
            <h2 className={h2}>Wat het kost</h2>
            <p className="text-[#5E524F] leading-relaxed">
              € {bedragInEuro()} inclusief btw. Eén vraag, één advies.
            </p>
          </section>

          <section className="mb-12">
            <h2 className={h2}>Eén kant van het verhaal</h2>
            <p className="text-[#5E524F] leading-relaxed">
              Ik lees alleen wat jij opschrijft. Je partner komt niet aan het woord en ik kan niet doorvragen. Dat
              betekent dat mijn antwoord gaat over hoe jij het beleeft, en niet over hoe het tussen jullie werkelijk
              zit. Daar schrijf ik ook vanuit.
            </p>
          </section>

          <section id="formulier">
            <h2 className={h2}>Je vraag voorleggen</h2>
            <AdviesForm />
          </section>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dienst) }} />
    </>
  );
}
