// Alle zichtbare tekst van het intakeformulier en de uitnodigingsmail, in het
// Nederlands en het Engels naast elkaar. Zo is één taal nooit stiekem
// achtergebleven bij de andere: wie hier iets wijzigt, ziet meteen het paar.
//
// De Nederlandse regels zijn woord voor woord die van het oorspronkelijke
// formulier. Er is niets herschreven, alleen verplaatst.

export type Taal = "nl" | "en";

export function leesTaal(waarde: unknown): Taal {
  return waarde === "en" ? "en" : "nl";
}

/**
 * De onderwerpen van de tevredenheidslijst. `sleutel` is wat er wordt
 * opgeslagen, altijd in het Nederlands, zodat de inzendingen van een
 * Engelstalige en een Nederlandstalige klant naast elkaar te lezen zijn.
 */
export const ONDERWERPEN: { sleutel: string; nl: string; en: string }[] = [
  { sleutel: "Financiën", nl: "Financiën", en: "Money and finances" },
  { sleutel: "Kinderen en opvoeding", nl: "Kinderen en opvoeding", en: "Children and parenting" },
  { sleutel: "Genegenheid en waardering tonen", nl: "Genegenheid en waardering tonen", en: "Showing affection and appreciation" },
  { sleutel: "Seks en intimiteit", nl: "Seks en intimiteit", en: "Sex and intimacy" },
  { sleutel: "Werk en loopbaan", nl: "Werk en loopbaan", en: "Work and career" },
  { sleutel: "Huishouden", nl: "Huishouden", en: "Running the household" },
  { sleutel: "Vertrouwen en jaloezie", nl: "Vertrouwen en jaloezie", en: "Trust and jealousy" },
  { sleutel: "Familie, schoonfamilie en vrienden", nl: "Familie, schoonfamilie en vrienden", en: "Family, in-laws and friends" },
  { sleutel: "Tijd samen en tijd voor jezelf", nl: "Tijd samen en tijd voor jezelf", en: "Time together and time to yourself" },
  { sleutel: "Alcohol, roken en drugs", nl: "Alcohol, roken en drugs", en: "Alcohol, smoking and drugs" },
  { sleutel: "Geloof en levensbeschouwing", nl: "Geloof en levensbeschouwing", en: "Faith and beliefs" },
  { sleutel: "Omgaan met stress en emoties", nl: "Omgaan met stress en emoties", en: "Dealing with stress and emotions" },
  { sleutel: "Toekomstplannen en wensen", nl: "Toekomstplannen en wensen", en: "Plans and wishes for the future" },
  { sleutel: "Communicatie en meningsverschillen", nl: "Communicatie en meningsverschillen", en: "Communication and disagreements" },
  { sleutel: "Telefoon en sociale media", nl: "Telefoon en sociale media", en: "Phones and social media" },
];

type Formulierteksten = {
  bedanktKop: string;
  bedanktTekst: string;
  kop: string;
  intro: string;
  s01: string;
  naam: string;
  partnerNaam: string;
  geboortedatum: string;
  datumHint: string;
  telefoon: string;
  email: string;
  werk: string;
  adres: string;
  s02: string;
  samenSinds: string;
  samenwonend: string;
  ja: string;
  nee: string;
  kinderen: string;
  kinderenDetail: string;
  s03: string;
  probleem: string;
  tijdpad: string;
  ontwikkeling: string;
  erger: string;
  stabiel: string;
  verminderd: string;
  toelichting: string;
  laatsteKeer: string;
  coping: string;
  s04: string;
  gedachten: string;
  emoties: string;
  lichaam: string;
  s05: string;
  doel: string;
  merken: string;
  sterkeKanten: string;
  s06: string;
  tevredenheidNote: string;
  legendaLaag: string;
  legendaHoog: string;
  topDrie: string;
  gekozen: (n: number) => string;
  s07: string;
  andereBegeleiding: string;
  s08: string;
  veiligheidLead: string;
  veiligheidVraag: string;
  liefstBespreken: string;
  toelichtingOptioneel: string;
  s09: string;
  vastbesloten: string;
  schaalLaag: string;
  schaalHoog: string;
  schaalLabel: (v: number) => string;
  einde: string;
  soms: string;
  jaSerieus: string;
  s10: string;
  verwachtingen: string;
  s11: string;
  overig: string;
  herkomst: string;
  herkomstHint: string;
  s12: string;
  ondertekeningNote: string;
  consentVoor: string;
  privacyverklaring: string;
  consentNa: string;
  ondertekeningNaam: string;
  plaats: string;
  datum: string;
  verstuur: string;
  bezig: string;
  alleenViaLink: string;
  foutNetwerk: string;
  foutAlgemeen: (status: number) => string;
  voetRol: string;
  voetOnder: string;
  voetContact: string;
};

export const FORMULIER: Record<Taal, Formulierteksten> = {
  nl: {
    bedanktKop: "Bedankt!",
    bedanktTekst:
      "Je intakeformulier is verstuurd. Ik neem contact met je op voor de afspraak. Wat je hebt gedeeld, behandel ik vertrouwelijk.",
    kop: "Intakeformulier relatietherapie",
    intro:
      "Vul dit formulier zelfstandig in, dus zonder je partner. Er zijn geen goede of foute antwoorden. Vind je een vraag lastig te beantwoorden, sla hem dan gerust over. Alles wat je hier deelt, behandel ik vertrouwelijk. Klik onderaan op ‘Verstuur intake’ wanneer je klaar bent.",
    s01: "Persoonlijke gegevens",
    naam: "Je naam",
    partnerNaam: "Naam van je partner",
    geboortedatum: "Geboortedatum",
    datumHint: "dd-mm-jjjj",
    telefoon: "Telefoonnummer",
    email: "E-mailadres",
    werk: "Wat voor werk doe je?",
    adres: "Adres en woonplaats",
    s02: "Jullie relatie",
    samenSinds: "Hoe lang zijn jullie al bij elkaar?",
    samenwonend: "Wonen jullie samen?",
    ja: "Ja",
    nee: "Nee",
    kinderen: "Hebben jullie thuiswonende kinderen?",
    kinderenDetail: "Zo ja, hoeveel en hoe oud zijn ze?",
    s03: "Het vraagstuk in jullie relatie",
    probleem: "Beschrijf het probleem of vraagstuk in jullie relatie.",
    tijdpad: "Wanneer is het begonnen?",
    ontwikkeling: "Hoe heeft het zich sindsdien ontwikkeld?",
    erger: "Erger geworden",
    stabiel: "Stabiel gebleven",
    verminderd: "Verminderd",
    toelichting: "Eventuele toelichting",
    laatsteKeer:
      "Beschrijf de laatste keer dat het misging tussen jullie. Wat gebeurde er, wat zei of deed jij, en hoe liep het af?",
    coping: "Wat heb je of hebben jullie al geprobeerd, en wat heeft dat opgeleverd?",
    s04: "Jouw beleving",
    gedachten: "Wat gaat er door je heen als het vraagstuk speelt?",
    emoties: "Welke gevoelens roept het bij je op?",
    lichaam: "Wat merk je daarbij in je lichaam?",
    s05: "Doelen en sterke kanten",
    doel:
      "Wat zou je graag willen bereiken met de relatietherapie? Welk doel zie je voor jezelf en voor jullie relatie?",
    merken: "Stel dat de therapie heeft geholpen. Waaraan zou je dat in jullie dagelijks leven merken?",
    sterkeKanten: "Wat gaat er goed tussen jullie? Wat waardeer je aan je partner?",
    s06: "Tevredenheid per onderwerp",
    tevredenheidNote:
      "Hieronder staan onderwerpen waarover partners het oneens kunnen zijn. Geef per onderwerp aan hoe tevreden je bent over hoe jullie er samen mee omgaan. Het gaat louter om jouw eigen beleving.",
    legendaLaag: "1 = heel ontevreden",
    legendaHoog: "7 = heel tevreden",
    topDrie: "Welke 3 onderwerpen zijn voor jou het belangrijkst om in therapie aan te werken?",
    gekozen: (n) => `${n} van 3 gekozen`,
    s07: "Begeleiding",
    andereBegeleiding:
      "Ontvangen jullie momenteel nog andere begeleiding, therapie of behandeling, individueel of samen?",
    s08: "Veiligheid",
    veiligheidLead:
      "Deze vraag stel ik aan iedereen. Je hoeft niet in detail te treden; het helpt mij om jullie traject veilig en passend vorm te geven.",
    veiligheidVraag: "Is er in jullie relatie ooit sprake geweest van dreiging, intimidatie of geweld?",
    liefstBespreken: "Liever persoonlijk bespreken",
    toelichtingOptioneel: "Eventuele toelichting (optioneel)",
    s09: "Motivatie & toewijding",
    vastbesloten: "Hoe vastbesloten voel jij je om aan je relatie te blijven werken?",
    schaalLaag: "0 = twijfel sterk",
    schaalHoog: "10 = volledig vastbesloten",
    schaalLabel: (v) => `Vastbeslotenheid ${v}`,
    einde: "Heb je de afgelopen tijd nagedacht over het beëindigen van je relatie?",
    soms: "Soms",
    jaSerieus: "Ja, serieus",
    s10: "Verwachtingen",
    verwachtingen: "Wat verwacht je van mij als relatietherapeut, en van het traject?",
    s11: "Tot slot",
    overig: "Zijn er nog andere zaken die je zou willen bespreken of benoemen?",
    herkomst: "Hoe ben je bij mij terechtgekomen?",
    herkomstHint: "bijv. via de huisarts, Google, een bekende",
    s12: "Digitale ondertekening",
    ondertekeningNote:
      "Vink aan en vul je gegevens in om het formulier te ondertekenen. Dit is verplicht om de intake te kunnen versturen.",
    consentVoor:
      "Ik onderteken dit formulier digitaal en ga akkoord met de verwerking van mijn gegevens zoals beschreven in de ",
    privacyverklaring: "privacyverklaring",
    consentNa:
      ". Ik verklaar dit formulier naar waarheid te hebben ingevuld en begrijp dat de informatie vertrouwelijk wordt behandeld.",
    ondertekeningNaam: "Naam (ondertekening)",
    plaats: "Plaats",
    datum: "Datum",
    verstuur: "Verstuur intake",
    bezig: "Bezig met verzenden…",
    alleenViaLink: "Verzenden kan alleen via je persoonlijke uitnodigingslink.",
    foutNetwerk: "Netwerkfout. Probeer het opnieuw.",
    foutAlgemeen: (status) =>
      `Er ging iets mis bij het versturen (foutcode ${status}). Probeer het opnieuw.`,
    voetRol: "Eva Mulder · Relatietherapeut",
    voetOnder: "Relatietherapie aan huis",
    voetContact: "06 10096923 · Tilburg e.o.",
  },
  en: {
    bedanktKop: "Thank you",
    bedanktTekst:
      "Your intake form has been sent. I will contact you to arrange our appointment. Everything you have shared is treated confidentially.",
    kop: "Intake form for couples therapy",
    intro:
      "Please fill in this form on your own, so without your partner. There are no right or wrong answers. If a question is hard to answer, feel free to skip it. Everything you share here is treated confidentially. Click ‘Send intake form’ at the bottom when you are done.",
    s01: "Personal details",
    naam: "Your name",
    partnerNaam: "Your partner's name",
    geboortedatum: "Date of birth",
    datumHint: "dd-mm-yyyy",
    telefoon: "Phone number",
    email: "Email address",
    werk: "What kind of work do you do?",
    adres: "Address and town",
    s02: "Your relationship",
    samenSinds: "How long have you been together?",
    samenwonend: "Do you live together?",
    ja: "Yes",
    nee: "No",
    kinderen: "Do you have children living at home?",
    kinderenDetail: "If so, how many and how old are they?",
    s03: "The issue in your relationship",
    probleem: "Describe the problem or the issue in your relationship.",
    tijdpad: "When did it start?",
    ontwikkeling: "How has it developed since then?",
    erger: "It has got worse",
    stabiel: "It has stayed the same",
    verminderd: "It has eased",
    toelichting: "Anything you want to add",
    laatsteKeer:
      "Describe the last time things went wrong between you. What happened, what did you say or do, and how did it end?",
    coping: "What have you or the two of you already tried, and what did that bring?",
    s04: "How you experience it",
    gedachten: "What goes through your mind when the issue comes up?",
    emoties: "What feelings does it bring up in you?",
    lichaam: "What do you notice in your body at those moments?",
    s05: "Goals and strengths",
    doel:
      "What would you like to achieve in couples therapy? What goal do you see for yourself and for your relationship?",
    merken: "Suppose the therapy has helped. What would you notice in your daily life together?",
    sterkeKanten: "What goes well between you? What do you value in your partner?",
    s06: "Satisfaction per subject",
    tevredenheidNote:
      "Below are subjects that partners can disagree about. For each one, say how satisfied you are with the way the two of you handle it. This is only about how you experience it yourself.",
    legendaLaag: "1 = very dissatisfied",
    legendaHoog: "7 = very satisfied",
    topDrie: "Which 3 subjects matter most to you to work on in therapy?",
    gekozen: (n) => `${n} of 3 chosen`,
    s07: "Other support",
    andereBegeleiding:
      "Are you currently receiving any other support, therapy or treatment, on your own or together?",
    s08: "Safety",
    veiligheidLead:
      "I ask everyone this question. You do not have to go into detail; it helps me to shape your sessions safely and in a way that fits.",
    veiligheidVraag: "Has there ever been threat, intimidation or violence in your relationship?",
    liefstBespreken: "I would rather discuss this in person",
    toelichtingOptioneel: "Anything you want to add (optional)",
    s09: "Motivation & commitment",
    vastbesloten: "How determined do you feel to keep working on your relationship?",
    schaalLaag: "0 = serious doubts",
    schaalHoog: "10 = completely determined",
    schaalLabel: (v) => `Determination ${v}`,
    einde: "Have you been thinking about ending your relationship lately?",
    soms: "Sometimes",
    jaSerieus: "Yes, seriously",
    s10: "Expectations",
    verwachtingen: "What do you expect from me as a couples therapist, and from the sessions?",
    s11: "Finally",
    overig: "Is there anything else you would like to raise or mention?",
    herkomst: "How did you find me?",
    herkomstHint: "e.g. through your GP, Google, someone you know",
    s12: "Digital signature",
    ondertekeningNote:
      "Tick the box and fill in your details to sign the form. This is required before the intake form can be sent.",
    consentVoor:
      "I sign this form digitally and agree to my data being processed as described in the ",
    privacyverklaring: "privacy statement",
    consentNa:
      ". I declare that I have filled in this form truthfully and understand that the information is treated confidentially.",
    ondertekeningNaam: "Name (signature)",
    plaats: "Place",
    datum: "Date",
    verstuur: "Send intake form",
    bezig: "Sending…",
    alleenViaLink: "The form can only be sent through your personal invitation link.",
    foutNetwerk: "Network error. Please try again.",
    foutAlgemeen: (status) => `Something went wrong while sending (error code ${status}). Please try again.`,
    voetRol: "Eva Mulder · Couples therapist",
    voetOnder: "Couples therapy at your home",
    voetContact: "+31 6 10096923 · Tilburg and surroundings",
  },
};

/** De tekst van de uitnodigingsmail, in beide talen. */
export type Uitnodiging = {
  onderwerp: string;
  aanhef: (naam: string | null) => string;
  kop: string;
  ondertitel: string;
  inleiding: string;
  knop: string;
  knopWerktNiet: string;
  geldigheid: string;
  groet: string;
  voettekst: string;
  plat: (aanhef: string, link: string) => string;
};

export const UITNODIGING: Record<
  Taal,
  {
    onderwerp: string;
    aanhef: (naam: string | null) => string;
    kop: string;
    ondertitel: string;
    inleiding: string;
    knop: string;
    knopWerktNiet: string;
    geldigheid: string;
    groet: string;
    voettekst: string;
    plat: (aanhef: string, link: string) => string;
  }
> = {
  nl: {
    onderwerp: "Intakeformulier Relatiepraktijk de Nieuwe Weelde",
    aanhef: (naam) => (naam ? `Beste ${naam},` : "Beste,"),
    kop: "Intakeformulier",
    ondertitel: "Relatietherapie aan huis · Tilburg",
    inleiding:
      "Fijn dat jullie aan de slag willen. Via onderstaande knop open je jouw persoonlijke intakeformulier. Vul het rustig en zelfstandig in. Zo kan ik onze eerste afspraak goed voorbereiden.",
    knop: "Open het intakeformulier",
    knopWerktNiet: "Werkt de knop niet? Kopieer dan deze link in je browser:",
    geldigheid: "Deze link is persoonlijk en blijft een beperkte tijd geldig.",
    groet: "Hartelijke groet,",
    voettekst: "Relatiepraktijk de Nieuwe Weelde · Tilburg e.o.",
    plat: (aanhef, link) => `${aanhef}

Fijn dat jullie aan de slag willen. Vul het intakeformulier in via deze link:
${link}

Deze link is persoonlijk en blijft een beperkte tijd geldig.

Hartelijke groet,
Eva Mulder
Relatiepraktijk de Nieuwe Weelde`,
  },
  en: {
    onderwerp: "Intake form Relatiepraktijk de Nieuwe Weelde",
    aanhef: (naam) => (naam ? `Dear ${naam},` : "Hello,"),
    kop: "Intake form",
    ondertitel: "Couples therapy at your home · Tilburg",
    inleiding:
      "Good to hear that you want to get started. The button below opens your personal intake form. Take your time and fill it in on your own. That way I can prepare our first appointment properly.",
    knop: "Open the intake form",
    knopWerktNiet: "If the button does not work, copy this link into your browser:",
    geldigheid: "This link is personal and stays valid for a limited time.",
    groet: "Kind regards,",
    voettekst: "Relatiepraktijk de Nieuwe Weelde · Tilburg and surroundings",
    plat: (aanhef, link) => `${aanhef}

Good to hear that you want to get started. Please fill in the intake form through this link:
${link}

This link is personal and stays valid for a limited time.

Kind regards,
Eva Mulder
Relatiepraktijk de Nieuwe Weelde`,
  },
};

/** De mail na een betaald online gesprek: bevestiging plus de vragenlijst. */
export const UITNODIGING_GESPREK: Record<Taal, Uitnodiging> = {
  nl: {
    onderwerp: "Online gesprek Relatiepraktijk de Nieuwe Weelde",
    aanhef: (naam) => (naam ? `Beste ${naam},` : "Beste,"),
    kop: "Je afspraak is betaald",
    ondertitel: "Online gesprek \u00b7 45 minuten",
    inleiding:
      "Dank je wel, je betaling is binnen. Via onderstaande knop open je een korte vragenlijst. Die lees ik voordat we elkaar spreken. De data voor het gesprek mail ik je apart, meestal binnen \u00e9\u00e9n werkdag en uiterlijk binnen twee.",
    knop: "Open de vragenlijst",
    knopWerktNiet: "Werkt de knop niet? Kopieer dan deze link in je browser:",
    geldigheid: "Deze link is persoonlijk en blijft een beperkte tijd geldig.",
    groet: "Hartelijke groet,",
    voettekst: "Relatiepraktijk de Nieuwe Weelde",
    plat: (aanhef, link) => `${aanhef}

Dank je wel, je betaling is binnen. Vul de korte vragenlijst in via deze link:
${link}

De data voor het gesprek mail ik je apart, meestal binnen \u00e9\u00e9n werkdag en uiterlijk binnen twee.

Deze link is persoonlijk en blijft een beperkte tijd geldig.

Hartelijke groet,
Eva Mulder
Relatiepraktijk de Nieuwe Weelde`,
  },
  en: {
    onderwerp: "Online session Relatiepraktijk de Nieuwe Weelde",
    aanhef: (naam) => (naam ? `Dear ${naam},` : "Hello,"),
    kop: "Your appointment is paid",
    ondertitel: "Online session \u00b7 45 minutes",
    inleiding:
      "Thank you, your payment came through. The button below opens a short questionnaire. I read it before we speak. I will email you the possible dates separately, usually within one working day and at the latest within two.",
    knop: "Open the questionnaire",
    knopWerktNiet: "Button not working? Copy this link into your browser:",
    geldigheid: "This link is personal and remains valid for a limited time.",
    groet: "Kind regards,",
    voettekst: "Relatiepraktijk de Nieuwe Weelde",
    plat: (aanhef, link) => `${aanhef}

Thank you, your payment came through. Please fill in the short questionnaire here:
${link}

I will email you the possible dates separately.

This link is personal and remains valid for a limited time.

Kind regards,
Eva Mulder
Relatiepraktijk de Nieuwe Weelde`,
  },
};

/** Wat er anders heet op de verkorte vragenlijst voor het online gesprek. */
export const KORT_TEKSTEN: Record<Taal, { kop: string; intro: string; verstuur: string }> = {
  nl: {
    kop: "Vragenlijst voor ons gesprek",
    intro:
      "Een paar vragen vooraf, zodat ik ons gesprek kan voorbereiden. Vul in wat je kwijt wilt; uitgebreid hoeft niet. Sluiten jullie samen aan, vul hem dan in zoals het voor jou klopt.",
    verstuur: "Verstuur",
  },
  en: {
    kop: "A few questions before we speak",
    intro:
      "A few questions beforehand, so I can prepare our conversation. Write down what you want to share; it does not have to be extensive. If you are joining together, fill it in as it is true for you.",
    verstuur: "Send",
  },
};
