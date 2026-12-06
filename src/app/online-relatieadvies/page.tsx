import type { Metadata } from "next";
import { Clock, FileText, MessageSquare } from "lucide-react";
import AOSProvider from "@/components/AOSProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LandingHero from "@/components/LandingHero";
import RelatedLinks from "@/components/RelatedLinks";
import { breadcrumbJsonLd } from "@/lib/breadcrumb-schema";
import AdviesForm from "./AdviesForm";
import { WERKDAGEN_WOORD, bedragInEuro } from "@/lib/advies";
import { isTestsleutel } from "@/lib/mollie";

// De pagina wordt per bezoek opgebouwd, zodat het slot op het formulier
// meteen meebeweegt met de sleutel die op dat moment is ingesteld. Anders
// zou een uitrol met hergebruikte bouwresultaten de oude pagina bewaren.
export const dynamic = "force-dynamic";

const BEELD = "/pampas-breeze.jpg";
const BEELD_ALT = "Pampasgras tegen een blauwe lucht";

const INTRO =
  "Sommige mensen zitten met één vraag over hun relatie en willen daar geen heel traject voor beginnen. Ze willen weten hoe iemand die ermee werkt ernaar kijkt. Die vraag kun je me voorleggen. Je schrijft op wat er speelt en waar je niet uitkomt, en ik schrijf daar een antwoord op.";

// Bewust zonder plaatsnaam: deze dienst is niet aan Tilburg gebonden en moet
// in heel Nederland en Vlaanderen gevonden kunnen worden.
export const metadata: Metadata = {
  title: { absolute: "Online relatieadvies | Eén vraag, één uitgewerkt antwoord" },
  description:
    "Leg je vraag over je relatie voor aan een IBCT-relatietherapeut. Je krijgt binnen vijf werkdagen een uitgewerkt antwoord. € 95 inclusief btw.",
  alternates: { canonical: "https://www.praktijkdenieuweweelde.nl/online-relatieadvies" },
  openGraph: {
    title: "Online relatieadvies | Eén vraag, één uitgewerkt antwoord",
    description:
      "Leg je vraag over je relatie voor aan een IBCT-relatietherapeut. Je krijgt binnen vijf werkdagen een uitgewerkt antwoord. € 95 inclusief btw.",
    url: "https://www.praktijkdenieuweweelde.nl/online-relatieadvies",
    type: "website",
    images: [{ url: BEELD, alt: BEELD_ALT }],
  },
  robots: { index: true, follow: true },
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

const h2 = "text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866]";
const h3 = "text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3";
const kaart = "card-hover p-7 md:p-8 h-full";

const feiten = [
  { icon: MessageSquare, tekst: "Eén vraag, één advies" },
  { icon: Clock, tekst: `Binnen ${WERKDAGEN_WOORD} werkdagen` },
  { icon: FileText, tekst: `€ ${bedragInEuro()} inclusief btw` },
];

const stappen = [
  "Je vult het formulier in en betaalt met iDEAL.",
  "Ik lees je vraag en schrijf een antwoord.",
  `Binnen ${WERKDAGEN_WOORD} werkdagen krijg je een bericht dat het klaarstaat.`,
  "Je krijgt een persoonlijke link waarmee je je advies opent. Alleen jij hebt die link, en hij werkt dertig dagen. Het advies staat niet in de mail zelf, zodat niemand het zomaar in je mailbox tegenkomt.",
];

export default function OnlineRelatieadvies() {
  return (
    <AOSProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", item: "https://www.praktijkdenieuweweelde.nl" },
              {
                name: "Online relatieadvies",
                item: "https://www.praktijkdenieuweweelde.nl/online-relatieadvies",
              },
            ])
          ),
        }}
      />
      <Navbar />
      <main className="bg-[#F5F0EB]">
        <LandingHero
          kicker="Eén vraag, één uitgewerkt antwoord"
          h1="Online relatieadvies"
          subtitle={INTRO}
          image={BEELD}
          imageAlt={BEELD_ALT}
          ctaLabel="Deel je vraagstuk"
          ctaHref="#formulier"
          ctaPrimair
        />

        {/* De drie feiten */}
        <section className="bg-white pt-10 pb-2">
          <ul className="max-w-3xl mx-auto px-4 flex flex-wrap justify-center gap-3" data-aos="fade-up">
            {feiten.map((f) => (
              <li
                key={f.tekst}
                className="flex items-center gap-2.5 bg-[#F5F0EB] border border-[#946B66]/15 rounded-full pl-4 pr-5 py-2.5 text-sm text-[#5E524F]"
              >
                <f.icon className="w-4 h-4 text-[#C4A4A0] flex-shrink-0" />
                {f.tekst}
              </li>
            ))}
          </ul>
        </section>

        {/* Voor wie */}
        <section id="inhoud" className="section-padding bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            <div data-aos="fade-right">
              <h2 className={`${h2} mb-5`}>Voor wie dit past</h2>
              <p className="text-[#5E524F] leading-relaxed">
                Dit werkt het beste bij een vraag die je kunt afbakenen. Iets waar je zelf al over hebt nagedacht en
                waar je in vastloopt, bijvoorbeeld hoe een ruzie steeds dezelfde kant op gaat, een beslissing waar
                jullie niet uitkomen, of iets wat je al een tijd niet gezegd krijgt. Hoe nauwkeuriger je opschrijft wat
                er gebeurt, hoe meer ik ermee kan.
              </p>
            </div>

            <div
              data-aos="fade-left"
              data-aos-delay="150"
              className="bg-[#EDE6DD] rounded-[10px_26px_10px_26px] p-7 md:p-8"
            >
              <h2 className={h3}>Voor wie dit niet past</h2>
              <p className="text-[#5E524F] leading-relaxed">
                Gaat het over onveiligheid thuis, over geweld of over gedachten om jezelf iets aan te doen, dan is
                schrijven niet de goede vorm. Neem dan contact op met je huisarts. Krijg ik zo&apos;n vraag toch binnen,
                dan laat ik dat weten en betaal ik je terug.
              </p>
            </div>
          </div>
        </section>

        {/* Hoe het gaat */}
        <section className="section-padding bg-[#F5F0EB]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={`${h2} text-center mb-12`} data-aos="fade-up">
              Hoe het gaat
            </h2>
            <ol className="space-y-6">
              {stappen.map((stap, i) => (
                <li
                  key={stap}
                  data-aos="fade-up"
                  data-aos-delay={i * 100}
                  className="flex gap-5 bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-5 md:p-6"
                >
                  <span className="w-9 h-9 flex-shrink-0 rounded-full bg-[#E8D5D2]/50 text-[#946B66] font-semibold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <p className="text-[#5E524F] leading-relaxed self-center">{stap}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Wat je krijgt, wat het kost, één kant */}
        <section className="section-padding bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-7">
            <div data-aos="fade-up" className={kaart}>
              <h2 className={h3}>Wat je krijgt</h2>
              <p className="text-[#5E524F] leading-relaxed">
                Een uitgeschreven antwoord op je vraag. Ik schrijf wat ik zie in wat je beschrijft, wat daarin een rol
                kan spelen en wat je zou kunnen proberen. Ik stel geen diagnose en ik spreek me niet uit over wie
                gelijk heeft.
              </p>
            </div>

            <div data-aos="fade-up" data-aos-delay="100" className={kaart}>
              <h2 className={h3}>Wat het kost</h2>
              <p className="text-3xl font-bold text-[#6B6866]">€ {bedragInEuro()}</p>
              <p className="text-[#C4A4A0] text-sm mt-1">inclusief btw</p>
              <p className="text-[#5E524F] leading-relaxed mt-4">Eén vraag, één advies.</p>
            </div>

            <div data-aos="fade-up" data-aos-delay="200" className={kaart}>
              <h2 className={h3}>Eén kant van het verhaal</h2>
              <p className="text-[#5E524F] leading-relaxed">
                Ik lees alleen wat jij opschrijft. Je partner komt niet aan het woord en ik kan niet doorvragen. Dat
                betekent dat mijn antwoord gaat over hoe jij het beleeft, en niet over hoe het tussen jullie werkelijk
                zit. Daar schrijf ik ook vanuit.
              </p>
            </div>
          </div>
        </section>

        {/* Formulier */}
        <section id="formulier" className="section-padding bg-[#F5F0EB]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={`${h2} text-center mb-10`} data-aos="fade-up">
              Je vraag voorleggen
            </h2>
            <div data-aos="fade-up" data-aos-delay="100">
              {isTestsleutel() ? (
                <div className="bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-6 md:p-8">
                  <p className="text-[#5E524F] leading-relaxed">
                    Dit formulier staat even uit, omdat de betaling nog niet helemaal klaar is. Wil je je vraag toch
                    voorleggen, stuur dan een bericht via{" "}
                    <a href="/#contact" className="text-[#946B66] underline underline-offset-2">
                      het contactformulier
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <AdviesForm />
              )}
            </div>
          </div>
        </section>
        <RelatedLinks
          heading="Lees verder"
          intro="Waar ik aan huis kom, hoe IBCT werkt en wat jullie kunnen verwachten."
          landings={["relatietherapie-aan-huis", "ibct-relatietherapie"]}
          posts={["wanneer-is-relatietherapie-zinvol", "relatiecoach-of-relatietherapeut"]}
          background="white"
        />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dienst) }}
      />
    </AOSProvider>
  );
}
