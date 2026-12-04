import AOSProvider from "@/components/AOSProvider";
import ScrollProgress from "@/components/ScrollProgress";
import FloatingParticles from "@/components/FloatingParticles";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import QuoteBanner from "@/components/QuoteBanner";
import OverMij from "@/components/OverMij";
import IBCT from "@/components/IBCT";
import Statistieken from "@/components/Statistieken";
import Werkwijze from "@/components/Werkwijze";
import InTilburg, { tilburgFaqJsonLd, tilburgFaqs } from "@/components/InTilburg";
import LandingFAQ from "@/components/LandingFAQ";
import QuoteSection from "@/components/QuoteSection";
import Tarieven from "@/components/Tarieven";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <AOSProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tilburgFaqJsonLd) }}
      />
      <ScrollProgress />
      <FloatingParticles />
      <Navbar />
      <Hero />
      <QuoteBanner />
      <OverMij />
      <IBCT />
      <Statistieken />
      <Werkwijze />
      <InTilburg />
      <QuoteSection />
      <Tarieven />
      <LandingFAQ heading="Veelgestelde vragen" items={tilburgFaqs} />
      <Contact />
      <Footer />
    </AOSProvider>
  );
}
