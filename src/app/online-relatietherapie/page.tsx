import type { Metadata } from "next";
import { Clock, Monitor, Users } from "lucide-react";
import AOSProvider from "@/components/AOSProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RelatedLinks from "@/components/RelatedLinks";
import { breadcrumbJsonLd } from "@/lib/breadcrumb-schema";
import GesprekForm from "./GesprekForm";
import { HeroBeeld, Komt, Stappen } from "./Beweging";
import stijl from "./pagina.module.css";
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
  "Ik mail je concrete data, met een korte vragenlijst erbij. Meestal binnen één werkdag, uiterlijk binnen twee.",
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
              { name: "Online relatietherapie", item: ADRES },
            ]),
          ),
        }}
      />
      <AOSProvider>
        <Navbar />
        <main className={stijl.pagina}>
          <span className={`${stijl.vlek} ${stijl.vlekEen}`} aria-hidden="true" />
          <span className={`${stijl.vlek} ${stijl.vlekTwee}`} aria-hidden="true" />
          <span className={`${stijl.vlek} ${stijl.vlekDrie}`} aria-hidden="true" />

          {/* Hero: beeld met een sluier, en het glas erover. */}
          <section className="relative min-h-[82vh] flex items-end overflow-hidden">
            <HeroBeeld src={BEELD} alt={BEELD_ALT} />
            <div className={stijl.heroSluier} aria-hidden="true" />
            <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-40">
              <Komt>
                <div className={`${stijl.glas} rounded-[16px_56px_16px_56px] px-7 py-9 sm:px-12 sm:py-12 max-w-3xl`}>
                  <p className="text-[#946B66] text-xs tracking-[0.18em] uppercase mb-4">
                    Eén afspraak, online
                  </p>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] leading-[1.05] mb-5 text-balance max-w-[14ch]">
                    Eén gesprek van {MINUTEN} minuten
                  </h1>
                  <p className="text-lg text-[#5E524F] leading-relaxed mb-8 max-w-2xl">{INTRO}</p>
                  <a href="#boeken" className="btn-primary inline-block px-8 py-4 font-semibold">
                    Afspraak maken
                  </a>
                </div>
              </Komt>
            </div>
          </section>

          {/* De drie feiten, als glazen pillen die net over de hero schuiven. */}
          <section className="relative z-10 -mt-10">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid gap-4 sm:grid-cols-3">
                {FEITEN.map(([Pictogram, kop, tekst], i) => (
                  <Komt key={kop} vertraging={i * 90}>
                    <div
                      className={`${stijl.glas} ${stijl.kaart} h-full rounded-[12px_36px_12px_36px] px-6 py-5 flex items-start gap-3`}
                    >
                      <Pictogram className="mt-0.5 h-5 w-5 shrink-0 text-[#946B66]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#6B6866]">{kop}</p>
                        <p className="text-sm text-[#5E524F]">{tekst}</p>
                      </div>
                    </div>
                  </Komt>
                ))}
              </div>
            </div>
          </section>

          {/* Het eerste paneel leunt naar rechts. */}
          <section className="relative mt-20">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className={`${stijl.paneel} ${stijl.glas}`} style={{ marginTop: 0 }}>
                <div className="max-w-3xl space-y-10">
                  <Komt>
                    <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                      Samen of alleen
                    </h2>
                    <p className="text-lg text-[#5E524F] leading-relaxed">
                      Jullie kunnen samen deelnemen. Alleen aansluiten kan ook, en dat is net zo welkom. Dan gaat het
                      gesprek over waar jij tegenaan loopt en over wat daarin jouw aandeel is.
                    </p>
                  </Komt>
                  <Komt vertraging={80}>
                    <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                      Dit gesprek staat op zichzelf
                    </h2>
                    <p className="text-lg text-[#5E524F] leading-relaxed">
                      Blijkt dat één afspraak niet genoeg is, dan overleggen we aan het eind wat een passende
                      vervolgstap kan zijn.
                    </p>
                  </Komt>
                </div>
              </div>
            </div>
          </section>

          {/* Het tweede paneel leunt de andere kant op en schuift eroverheen. */}
          <section className="relative">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div
                className={`${stijl.paneel} ${stijl.paneelAnders}`}
                style={{ background: "#EDE6DD" }}
              >
                <Komt>
                  <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-8">
                    Hoe het gaat
                  </h2>
                </Komt>
                <Stappen>
                  {STAPPEN.map((stap, i) => (
                    <li key={stap} className="pb-7 last:pb-0">
                      <Komt vertraging={i * 110}>
                        <div className="flex gap-5 items-start">
                          <span className={stijl.stapNummer}>{i + 1}</span>
                          <p className="text-lg text-[#5E524F] leading-relaxed pt-1">{stap}</p>
                        </div>
                      </Komt>
                    </li>
                  ))}
                </Stappen>
              </div>
            </div>
          </section>

          {/* Tarief en formulier. Het formulier zelf blijft wit, want daar moet
              je in kunnen lezen en typen. */}
          <section id="boeken" className="relative scroll-mt-28 pt-16 pb-4">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <Komt>
                <div className={`${stijl.glas} rounded-[16px_56px_16px_56px] overflow-hidden`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-7 sm:px-10 pt-7 pb-6 border-b border-[#946B66]/12">
                    <div>
                      <p className="text-xs tracking-[0.18em] uppercase text-[#946B66] mb-1">Tarief</p>
                      <p className="text-2xl font-[family-name:var(--font-playfair)] text-[#6B6866]">
                        € {bedragInEuro()} <span className="text-base text-[#5E524F]">inclusief btw</span>
                      </p>
                    </div>
                    <p className="text-sm text-[#5E524F]/70">€ {bedragExclBtw()} exclusief btw</p>
                  </div>
                  <div className="px-7 sm:px-10 py-8 bg-white/70">
                    {uit ? (
                      <p className="text-[#5E524F] leading-relaxed">
                        Het formulier staat even uit. Neem contact op via het contactformulier, dan plannen we het
                        samen.
                      </p>
                    ) : (
                      <GesprekForm kaal />
                    )}
                  </div>
                </div>
              </Komt>
            </div>
          </section>

          {/* Veelgestelde vragen, als glazen kaartjes. */}
          <section className="relative pt-10 pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <Komt>
                <h2 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6">
                  Veelgestelde vragen
                </h2>
              </Komt>
              <dl className="space-y-4">
                {GESPREK_FAQS.map(({ q, a }, i) => (
                  <Komt key={q} vertraging={i * 90}>
                    <div className={`${stijl.glas} ${stijl.kaart} rounded-[12px_36px_12px_36px] px-6 py-5`}>
                      <dt className="font-semibold text-[#6B6866] mb-1">{q}</dt>
                      <dd className="text-[#5E524F] leading-relaxed">{a}</dd>
                    </div>
                  </Komt>
                ))}
              </dl>
            </div>
          </section>

          <RelatedLinks
            heading="Lees verder"
            intro="Hoe IBCT werkt, waar ik aan huis kom en wat jullie kunnen verwachten."
            landings={["ibct-relatietherapie", "relatietherapie-aan-huis"]}
            posts={["wanneer-is-relatietherapie-zinvol", "relatiecoach-of-relatietherapeut"]}
            background="white"
          />
        </main>
        <Footer />
      </AOSProvider>
    </>
  );
}
