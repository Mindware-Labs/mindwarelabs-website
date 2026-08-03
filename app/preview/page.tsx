import type { Metadata } from "next";
import MotionProvider from "@/components/MotionProvider";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import MetricsSection from "@/components/MetricsSection";
import TechStackRow from "@/components/TechStackRow";
import ServicesSection from "@/components/ServicesSection";
import ProcessSection from "@/components/ProcessSection";
import ProjectsSection from "@/components/ProjectsSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

/* Vista privada del sitio completo mientras la home muestra el banner de
   "en construcción". No se enlaza desde ningún sitio y queda fuera de
   buscadores (aquí y en robots.ts). */
export const metadata: Metadata = {
  title: "Preview",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  alternates: { canonical: null },
};

export default function PreviewPage() {
  return (
    <MotionProvider>
      <ChatbotWidget />
      <main>
        <Navbar />
        <HeroSection />
        <MetricsSection />
        <TechStackRow />
        <ServicesSection />
        <ProcessSection />
        <ProjectsSection />
        <CTASection />
        <Footer />
      </main>
    </MotionProvider>
  );
}
