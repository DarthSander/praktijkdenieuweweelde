import type { Metadata } from "next";
import { Clock, Monitor, Users } from "lucide-react";
import AOSProvider from "@/components/AOSProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LandingHero from "@/components/LandingHero";
import RelatedLinks from "@/components/RelatedLinks";
import { breadcrumbJsonLd } from "@/lib/breadcrumb-schema";
import GesprekForm from "./GesprekForm";
import { MINUTEN, bedragExclBtw, bedragInEuro } from "@/lib/gesprek";
import { GESPREK_FAQS, gesprekFaqJsonLd } from "@/lib/gesprek-faq";
import { isTestsleutel } from "@/lib/mollie";

// De pagina wordt per bezoek opgebouwd, zodat het slot op het formulier
// meebeweegt met de sleutel die op dat moment is ingesteld.
export const dynamic = "force-dynamic";

const ADRES = "https://www.praktijkdenieuweweelde.nl/online-relatietherapie";
const BEELD = "/pampas-water.jpg";
const BEELD_ALT = "Pampasgras aan het water";

const INTRO =
  "Dit is één gesprek van 45 minuten, online via Teams, met of zonder je partner erbij. Je legt voor wat er speelt, we kijken er samen naar, en daarna bepaal je zelf wat je ermee doet.";

// Bewust zonder plaatsnaam: dit gesprek is niet aan Tilburg gebonden.
export const metadata: Metadata = {
  title: {
    absolute: "Online relatietherapie | Eén gesprek van 45 minuten",
  },
  description:
    "Een online gesprek van 45 minuten via Teams, samen of alleen. € 115 inclusief btw.",
  alternates: { canonical: ADRES },
  openGraph: {
    title: "Online relatietherapie | Eén gesprek van 45 minuten",
    description:
      "Een online gesprek van 45 minuten via Teams, samen of alleen. € 115 inclusief btw.",
    url: ADRES,
    type: "website",
    images: [{ url: BEELD, alt: BEELD_ALT }],
  },
  robots: { index: true, follow: true },
};

const dienst = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Eenmalig online gesprek",
  serviceType: "Relatietherapie",
  description:
    "Eén gesprek van 45 minuten via Teams, samen of alleen, zonder vervolgtraject.",
  provider: {
    "@type": "Person",
    name: "Eva Mulder",
    jobTitle: "IBCT-relatietherapeut",
  },
  areaServed: [
    { "@type": "Country", name: "Nederland" },
    { "@type": "Country", name: "België" },
  ],
  offers: {
    "@type": "Offer",
    price: "115.00",
    priceCurrency: "EUR",
    url: ADRES,
  },
};

const FEITEN: [typeof Clock, string, string][] = [
  [Clock, "45 minuten", "Eén afspraak, geen traject"],
  [Monitor, "Via Teams", "Vanaf je eigen plek"],
  [Users, "Samen of alleen", "Allebei is goed"],
];

const STAPPEN: string[] = [
  "Je betaalt vooraf en kruist aan welke momenten je passen.",
  "Ik mail je concrete data op die momenten, met een korte vragenlijst erbij. Meestal binnen één werkdag, uiterlijk binnen twee.",
  "Die vragenlijst lees ik voordat we elkaar spreken.",
];

export default function Pagina() {
  const uit = isTestsleutel();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dienst) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gesprekFaqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", item: "https://www.praktijkdenieuweweelde.nl" },
              { name: "Eenmalig online gesprek", item: ADRES },
            ]),
          ),
        }}
      />
      <AOSProvider>
        <Navbar />
        <main>
          <LandingHero
            kicker="Eén afspraak, online"
            h1={`Eén gesprek van ${MINUTEN} minuten`}
            subtitle={INTRO}
            image={BEELD}
            imageAlt={BEELD_ALT}
            ctaLabel="Een moment afspreken"
            ctaHref="#boeken"
            ctaPrimair
          />

          <section className="bg-white pt-10 pb-2">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid gap-4 sm:grid-cols-3">
                {FEITEN.map(([Pictogram, kop, tekst]) => (
                  <div
                    key={kop}
                    className="flex items-start gap-3 rounded-[10px_26px_10px_26px] border border-[#946B66]/15 bg-[#F5F0EB] px-5 py-4"
                  >
                    <Pictogram
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#946B66]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#6B6866]">{kop}</p>
                      <p className="text-sm text-[#5E524F]">{tekst}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white py-14">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div>
                <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                  Samen of alleen
                </h2>
                <p className="text-lg text-[#5E524F] leading-relaxed">
                  Jullie kunnen samen deelnemen. Alleen aansluiten kan ook, en
                  dat is net zo welkom. Dan gaat het gesprek over waar jij
                  tegenaan loopt en over wat daarin jouw aandeel is.
                </p>
              </div>

              <div>
                <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                  Dit gesprek staat op zichzelf
                </h2>
                <p className="text-lg text-[#5E524F] leading-relaxed">
                  Blijkt dat één afspraak niet genoeg is, dan overleggen we aan
                  het eind wat een passende vervolgstap kan zijn.
                </p>
              </div>

              <div>
                <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                  Hoe het gaat
                </h2>
                <ol className="space-y-4">
                  {STAPPEN.map((stap, i) => (
                    <li
                      key={stap}
                      className="flex gap-4 text-lg text-[#5E524F] leading-relaxed"
                    >
                      <span className="font-[family-name:var(--font-playfair)] text-2xl leading-none text-[#946B66]">
                        {i + 1}
                      </span>
                      <span>{stap}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div id="boeken" className="scroll-mt-28">
                <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                  Tarief
                </h2>
                <p className="text-lg text-[#5E524F] leading-relaxed mb-8">
                  € {bedragInEuro()} inclusief btw, € {bedragExclBtw()}{" "}
                  exclusief btw.
                </p>
                {uit ? (
                  <div className="bg-white border border-[#946B66]/15 rounded-[10px_26px_10px_26px] p-6 md:p-8">
                    <p className="text-[#5E524F] leading-relaxed">
                      Het formulier staat even uit. Neem contact op via het
                      contactformulier, dan plannen we het samen.
                    </p>
                  </div>
                ) : (
                  <GesprekForm />
                )}
              </div>
            </div>
          </section>

          <section className="bg-white pb-14">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6">
              Veelgestelde vragen
            </h2>
            <dl className="space-y-6">
              {GESPREK_FAQS.map(({ q, a }) => (
                <div key={q}>
                  <dt className="font-semibold text-[#6B6866] mb-1">{q}</dt>
                  <dd className="text-[#5E524F] leading-relaxed">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <RelatedLinks
            heading="Lees verder"
            intro="Hoe IBCT werkt, waar ik aan huis kom en wat jullie kunnen verwachten."
            landings={["ibct-relatietherapie", "relatietherapie-aan-huis"]}
            posts={[
              "wanneer-is-relatietherapie-zinvol",
              "relatiecoach-of-relatietherapeut",
            ]}
            background="white"
          />
        </main>
        <Footer />
      </AOSProvider>
    </>
  );
}
