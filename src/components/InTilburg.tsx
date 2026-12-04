import { faqJsonLd, type FAQItem } from "@/lib/faq-schema";

// De teksten in dit onderdeel komen woord voor woord van de pagina
// /relatietherapie-tilburg, die is opgegaan in de homepage. Er is niets
// herschreven, alleen verplaatst.

const faqs: FAQItem[] = [
  {
    q: "In welke wijken van Tilburg kom je aan huis?",
    a: "Ik werk door heel Tilburg en directe omgeving. Denk aan wijken zoals de Reeshof, met Heerevelden, Huibeven, Dalem, Dongewijk en de Gesworen Hoek. Verder kom ik in Berkel-Enschot en de aangrenzende wijken. Ook in nabijgelegen plaatsen zoals Dongen, Udenhout, Goirle en Loon op Zand kom ik meestal. Stuur gerust een bericht als je wilt weten of jullie adres binnen het werkgebied valt.",
  },
  {
    q: "Wat kost relatietherapie in Tilburg bij jou?",
    a: "Een IBCT-sessie van 75 minuten kost €155 exclusief btw, inclusief reiskosten binnen het werkgebied. Deze tarieven en de sessieduur van 75 minuten gelden vanaf 1 oktober 2026. Voor cliënten die reeds in behandeling zijn, blijven de oude tarieven van kracht.",
  },
  {
    q: "Hoe snel kunnen wij starten?",
    a: "Dat hangt af van wat er op dat moment vrij is. Stuur een bericht via het contactformulier, dan laat ik weten wanneer er ruimte is.",
  },
  {
    q: "Wordt relatietherapie vergoed door de zorgverzekeraar?",
    a: "De basisverzekering dekt het niet. Raadpleeg je aanvullende verzekering en je polisvoorwaarden om te kijken of je in aanmerking komt voor mogelijke vergoedingen.",
  },
  {
    q: "Wij twijfelen of relatietherapie iets voor ons is.",
    a: "Twijfel is heel normaal, zeker als jullie al veel hebben geïnvesteerd in jullie relatie. In een intakegesprek onderzoeken we samen of IBCT past bij jullie situatie.",
  },
  {
    q: "Wat als wij verschillend gemotiveerd zijn?",
    a: "Dat komt vaak voor. Zolang de twijfelende partner bereid is eerlijk te zijn over die aarzeling, kan een traject zinvol zijn.",
  },
];

export const tilburgFaqJsonLd = faqJsonLd(faqs);
export const tilburgFaqs = faqs;

export default function InTilburg() {
  return (
    <>
      <section id="tilburg" className="section-padding bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-6 text-center"
            data-aos="fade-up"
          >
Voor koppels in Tilburg die elkaar even kwijt zijn
          </h2>
          <div className="text-[#5E524F] text-base md:text-lg leading-relaxed space-y-5" data-aos="fade-up">
            <p>Veel koppels wachten lang voordat ze hulp inschakelen. Vaak komt dat doordat het
                probleem lastig te benoemen is. Er is niet één ruzie aan te wijzen en toch klopt
                er iets niet meer. In de sessies kijken we naar wat zich tussen jullie herhaalt,
                waar dat patroon vandaan komt en hoe jullie het kunnen doorbreken.</p>
            <p>Ik kom daarvoor naar jullie toe, in Tilburg of in de omliggende plaatsen. Thuis
                moeten jullie elkaar weer zien te vinden. Dan is het fijn als het gesprek precies
                daar plaatsvindt.</p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-[#F5F0EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12" data-aos="fade-up">
            <h2 className="text-3xl md:text-4xl font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] mb-4">
              In welke situaties werkt IBCT?
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
              {[
                {
                  title: "Het gesprek loopt altijd hetzelfde af",
                  text: "Jullie beginnen over iets kleins en komen altijd op dezelfde plek uit. De een wordt fel en de ander trekt zich terug.",
                },
                {
                  title: "Na vreemdgaan of een leugen",
                  text: "Een van jullie beiden is ontzettend gekwetst of geraakt. Jullie willen weten of herstel mogelijk is en wat daarvoor nodig zou zijn.",
                },
                {
                  title: "Afstand zonder ruzie",
                  text: "Er is geen conflict en toch voelt het niet meer samen. De gesprekken gaan over boodschappen, de planning en wie wat doet in huis.",
                },
                {
                  title: "Er gaat van alles voor",
                  text: "Jonge kinderen, een zieke ouder, werk dat doorloopt. Er blijft aandacht over voor iedereen behalve voor elkaar.",
                },
                {
                  title: "Een van jullie twijfelt",
                  text: "Blijven of gaan. Soms draagt een van jullie die vraag al een tijd alleen. Ook dan kunnen we onderzoeken wat er speelt, wat de uitkomst ook wordt.",
                },
                {
                  title: "Jullie willen het voor zijn",
                  text: "Er is geen crisis en toch merken jullie dat er onderhoud nodig is. Ook daarvoor kun je bij me terecht. We spreken samen af hoeveel sessies daarbij passen.",
                },
              ].map((item) => (
                <div key={item.title} className="bg-white rounded-2xl p-6 md:p-7 card-hover">
                  <h3 className="font-[family-name:var(--font-playfair)] font-bold text-[#6B6866] text-lg mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[#5E524F] text-sm md:text-base leading-relaxed">{item.text}</p>
                </div>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
