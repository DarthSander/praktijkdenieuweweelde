/** Veelgestelde vragen bij het online gesprek. Eén bron voor de pagina en voor de gestructureerde gegevens. */

import { faqJsonLd, type FAQItem } from "@/lib/faq-schema";

export const GESPREK_FAQS: FAQItem[] = [
  {
    q: "Is dit relatietherapie of relatieadvies?",
    a: "In dit gesprek werk ik vanuit dezelfde methode als in een traject, alleen blijft het bij één afspraak. Zoek je een los advies op één vraag, dan is dit de vorm waarin dat kan.",
  },
  {
    q: "Kan ik een gesprek boeken als ik in België woon?",
    a: "Ja. Het gesprek gaat via Teams, dus waar je woont maakt niet uit. Aan huis kom ik alleen in de omgeving van Tilburg.",
  },
];

export const gesprekFaqJsonLd = faqJsonLd(GESPREK_FAQS);
