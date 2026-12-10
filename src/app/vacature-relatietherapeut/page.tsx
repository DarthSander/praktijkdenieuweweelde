import type { Metadata } from "next";
import AOSProvider from "@/components/AOSProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LandingHero from "@/components/LandingHero";
import { breadcrumbJsonLd } from "@/lib/breadcrumb-schema";

const BEELD = "/pampas-indoor.jpg";
const BEELD_ALT = "Pampasgras in een lichte woonkamer";
const MAIL = "Info@praktijkdenieuweweelde.nl";

// Google toont een vacature niet meer na deze datum. Verleng hem hier als de
// vacature langer openstaat, anders verdwijnt hij uit de zoekresultaten.
const GEPLAATST = "2026-12-10";
const OPEN_TOT = "2027-06-30";

export const metadata: Metadata = {
  title: { absolute: "Vacature relatietherapeut IBCT | Tilburg, zelfstandig" },
  description:
    "Relatiepraktijk de Nieuwe Weelde zoekt een zelfstandige relatietherapeut die werkt vanuit IBCT. Sessies bij koppels thuis in de regio Tilburg. €75 tot €95 per sessie-uur.",
  alternates: { canonical: "https://www.praktijkdenieuweweelde.nl/vacature-relatietherapeut" },
  openGraph: {
    title: "Vacature relatietherapeut IBCT | Tilburg, zelfstandig",
    description:
      "Relatiepraktijk de Nieuwe Weelde zoekt een zelfstandige relatietherapeut die werkt vanuit IBCT. Sessies bij koppels thuis in de regio Tilburg.",
    url: "https://www.praktijkdenieuweweelde.nl/vacature-relatietherapeut",
    type: "website",
    images: [{ url: BEELD, alt: BEELD_ALT }],
  },
};

const vacature = {
  "@context": "https://schema.org",
  "@type": "JobPosting",
  title: "Relatietherapeut IBCT (zelfstandig)",
  description:
    "Relatiepraktijk de Nieuwe Weelde in Tilburg zoekt een zelfstandige relatietherapeut die werkt vanuit IBCT (Integrative Behavioral Couple Therapy). Je begeleidt koppels bij hen thuis. De aanmeldingen komen via de praktijk binnen; de administratie, de promotie en het eerste contact met cliënten lopen ook via de praktijk. De sessies vinden grotendeels in de avond plaats.",
  datePosted: GEPLAATST,
  validThrough: OPEN_TOT,
  employmentType: "CONTRACTOR",
  directApply: true,
  hiringOrganization: {
    "@type": "Organization",
    name: "Relatiepraktijk de Nieuwe Weelde",
    sameAs: "https://www.praktijkdenieuweweelde.nl",
    email: MAIL,
  },
  jobLocation: {
    "@type": "Place",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tilburg",
      addressRegion: "Noord-Brabant",
      addressCountry: "NL",
    },
  },
  applicantLocationRequirements: { "@type": "Country", name: "Nederland" },
  baseSalary: {
    "@type": "MonetaryAmount",
    currency: "EUR",
    value: { "@type": "QuantitativeValue", minValue: 75, maxValue: 95, unitText: "HOUR" },
  },
  qualifications: "Opgeleid in IBCT (Integrative Behavioral Couple Therapy). Werkzaam als zelfstandige.",
};

const h2 = "text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6";
const lijst = "space-y-3 text-[#5E524F] text-base md:text-lg leading-relaxed";

function Punt({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#C4A4A0] flex-shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export default function Vacature() {
  return (
    <AOSProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", item: "https://www.praktijkdenieuweweelde.nl" },
              {
                name: "Vacature relatietherapeut",
                item: "https://www.praktijkdenieuweweelde.nl/vacature-relatietherapeut",
              },
            ])
          ),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(vacature) }} />
      <Navbar />
      <main className="bg-[#F5F0EB]">
        <LandingHero
          kicker="Vacature"
          h1="Relatietherapeut IBCT, zelfstandig, regio Tilburg"
          subtitle="Relatiepraktijk de Nieuwe Weelde is een relatietherapiepraktijk in Tilburg die werkt vanuit IBCT (Integrative Behavioral Couple Therapy). De praktijk groeit. Er melden zich meer koppels aan dan er in mijn agenda passen, vooral voor de avonden. Daarom zoek ik een zelfstandige relatietherapeut die zich bij de praktijk wil aansluiten en samen met mij verder wil bouwen."
          image={BEELD}
          imageAlt={BEELD_ALT}
          ctaLabel="Solliciteren"
          ctaHref="#solliciteren"
          ctaPrimair
        />

        <section id="inhoud" className="section-padding bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={h2} data-aos="fade-up">
              Wat je gaat doen
            </h2>
            <div className="text-[#5E524F] text-base md:text-lg leading-relaxed space-y-5" data-aos="fade-up">
              <p>
                Je begeleidt koppels die de weg naar elkaar terug willen vinden. Je doet dat bij hen thuis, aan de
                keukentafel of op de bank. Dat is de plek waar hun patronen zich afspelen.
              </p>
              <p>
                De meeste koppels zijn jonge ouders met kinderen. Thuis hoeven zij geen oppas te regelen en zitten ze in
                hun eigen woonkamer, met jou als therapeut aan tafel.
              </p>
              <p>
                Je bent vrij om de sessies op je eigen manier vorm te geven, zolang je werkt volgens de principes van
                IBCT.
              </p>
            </div>
          </div>
        </section>

        <section className="section-padding bg-[#F5F0EB]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={h2} data-aos="fade-up">
              Wat ik je bied
            </h2>
            <ul className={lijst} data-aos="fade-up">
              <Punt>Je hoeft zelf geen cliënten te werven. De aanmeldingen komen via de praktijk binnen.</Punt>
              <Punt>Ik verzorg de administratie, de promotie van de praktijk en het eerste contact met cliënten.</Punt>
              <Punt>
                Je krijgt een eigen postvak van de praktijk en sjablonen voor visitekaartjes, intakeformulieren en de
                communicatie met cliënten.
              </Punt>
              <Punt>Eens in de drie weken hebben we samen casusoverleg.</Punt>
              <Punt>Je werkt bij cliënten thuis, dus je hebt geen kosten voor een praktijkruimte.</Punt>
              <Punt>
                Omdat de sessies grotendeels in de avond plaatsvinden, houd je overdag ruimte voor ander werk of een
                eigen praktijk.
              </Punt>
              <Punt>Je denkt mee over nieuwe trajecten die de praktijk gaat aanbieden.</Punt>
            </ul>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={h2} data-aos="fade-up">
              Wie ik zoek
            </h2>
            <ul className={lijst} data-aos="fade-up">
              <Punt>
                Je bent opgeleid in IBCT. Laat in je sollicitatie weten welke opleiding je hebt gevolgd en of je
                gecertificeerd bent.
              </Punt>
              <Punt>Je bent doordeweeks een aantal avonden beschikbaar. Dat is een belangrijke voorwaarde.</Punt>
              <Punt>Je woont bij voorkeur in de omgeving van Tilburg.</Punt>
              <Punt>Je denkt graag met me mee over wat er beter kan in de praktijk.</Punt>
            </ul>
          </div>
        </section>

        <section className="section-padding bg-[#F5F0EB]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-7">
            <div data-aos="fade-up" className="card-hover p-7 md:p-8">
              <h2 className="text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                Buiten de omgeving van Tilburg
              </h2>
              <p className="text-[#5E524F] leading-relaxed">
                Woon je niet in de omgeving van Tilburg maar wel elders in Noord-Brabant, bijvoorbeeld in Breda of Den
                Bosch, dan ben je ook welkom om te solliciteren.
              </p>
            </div>
            <div data-aos="fade-up" data-aos-delay="100" className="card-hover p-7 md:p-8">
              <h2 className="text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">Uren</h2>
              <p className="text-[#5E524F] leading-relaxed">Het aantal uren stemmen we samen af.</p>
            </div>
            <div data-aos="fade-up" data-aos-delay="200" className="card-hover p-7 md:p-8">
              <h2 className="text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-3">
                Vergoeding
              </h2>
              <p className="text-[#5E524F] leading-relaxed">
                Je ontvangt €75 tot €95 per sessie-uur, afhankelijk van je ervaring. Dat tarief geldt voor zowel
                gezamenlijke als individuele sessies. Reistijd en reiskosten binnen je eigen regio zijn daarbij
                inbegrepen.
              </p>
            </div>
          </div>
        </section>

        <section id="solliciteren" className="section-padding bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={h2} data-aos="fade-up">
              Solliciteren
            </h2>
            <div className="text-[#5E524F] text-base md:text-lg leading-relaxed space-y-5" data-aos="fade-up">
              <p>
                Stuur je cv en een motivatiebrief naar{" "}
                <a
                  href={`mailto:${MAIL}?subject=Sollicitatie%20relatietherapeut%20IBCT`}
                  className="text-[#946B66] underline underline-offset-2"
                >
                  {MAIL}
                </a>
                . Heb je eerst een vraag, stel hem gerust via hetzelfde adres.
              </p>
              <p>
                Eva Mulder
                <br />
                Relatiepraktijk de Nieuwe Weelde
              </p>
              <p>
                <a
                  href={`mailto:${MAIL}?subject=Sollicitatie%20relatietherapeut%20IBCT`}
                  className="btn-primary inline-block px-8 py-4 font-semibold"
                >
                  Solliciteren
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </AOSProvider>
  );
}
