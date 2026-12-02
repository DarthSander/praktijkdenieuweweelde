import { Check } from "lucide-react";

const plans = [
  {
    title: "Relatietherapie Sessie",
    subtitle: "Intake of vervolgsessie bij jullie thuis of op een externe praktijklocatie",
    sessions: "Gemiddeld 10 sessies",
    price: 155,
    priceSuffix: ",-",
    per: "/ 75 minuten",
    inclBtw: "€ 187,55 inclusief btw",
    features: [
      "Inclusief reiskosten binnen Tilburg",
      "IBCT methode",
      "Praktische oefeningen voor thuis",
    ],
    cta: "Afspraak maken",
    delay: "100",
  },
  {
    title: "Online relatieadvies",
    subtitle: "E\u00e9n vraag, \u00e9\u00e9n uitgewerkt antwoord",
    sessions: "Zonder dat je een traject ingaat",
    price: 95,
    priceSuffix: ",-",
    per: "inclusief btw",
    features: [
      "Je legt je vraag voor via het formulier",
      "Binnen vijf werkdagen een antwoord",
      "Je leest het op een eigen, beveiligde pagina",
    ],
    cta: "Leg je vraag voor",
    href: "/online-relatieadvies",
    delay: "200",
  },
  {
    title: "Individuele relatietherapie",
    subtitle: "Individuele begeleiding",
    sessions: "Voor wie zelf aan de slag wil gaan",
    price: 125,
    priceSuffix: ",-",
    per: "/ 60 minuten",
    inclBtw: "€ 151,25 inclusief btw",
    features: [
      "Inzicht in je eigen aandeel in terugkerende relatiepatronen",
      "Leren omgaan met verschillen en dat wat niet verandert",
      "Werken aan gedrag en reacties die jij wilt veranderen",
    ],
    cta: "Afspraak maken",
    delay: "300",
  },
];

export default function Tarieven() {
  return (
    <section id="tarieven" className="section-padding bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-4" data-aos="fade-up">
          <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866]">
            Tarieven
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mt-12">
          {plans.map((plan) => (
            <div
              key={plan.title}
              data-aos="fade-up"
              data-aos-delay={plan.delay}
              className="tarief-card card-accent-hover bg-[#F5F0EB] rounded-2xl p-8 flex flex-col"
            >
              <h3 className="text-xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-1">
                {plan.title}
              </h3>
              <div className="min-h-[3.5rem] mb-5">
                <p className="text-[#C4A4A0] text-sm mb-1">{plan.subtitle}</p>
                {plan.sessions && (
                  <p className="text-[#C4A4A0] text-xs italic">{plan.sessions}</p>
                )}
              </div>
              <div className="mb-8">
                <p className="text-3xl font-bold text-[#6B6866]">
                  €{plan.price}{plan.priceSuffix}
                  <span className="text-base font-normal text-[#C4A4A0] ml-1">{plan.per}</span>
                </p>
                {plan.inclBtw && (
                  <p className="text-[#C4A4A0] text-sm mt-1">{plan.inclBtw}</p>
                )}
              </div>
              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center text-[#5E524F] text-sm">
                    <Check className="w-4 h-4 text-[#D4B5B1] mr-3 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={plan.href ?? "#contact"}
                className="block text-center px-6 py-3 rounded-full font-semibold transition-all duration-300 mt-auto btn-primary"
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-[#5E524F] mt-8">
          Deze tarieven en de sessieduur van 75 minuten gelden vanaf 1 oktober 2026. Voor cliënten die reeds in behandeling zijn, blijven de oude tarieven van kracht.
        </p>

        <p className="text-center text-xs text-[#C4A4A0] mt-3">
          * De basisverzekering dekt het niet. Raadpleeg je aanvullende verzekering en je polisvoorwaarden om te kijken of je in aanmerking komt voor mogelijke vergoedingen. De bedragen in lichte druk zijn inclusief 21% btw.
        </p>
      </div>
    </section>
  );
}
