import MotionProvider from "@/components/MotionProvider";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AtlasSection from "@/components/AtlasSection";

/* Rework en curso: la página se reconstruye sección a sección. El hero y la
   plataforma de servicios ya están activos; los componentes anteriores siguen
   en components/ para reaprovecharlos o rehacerlos uno a uno. */
export default function Home() {
  return (
    <MotionProvider>
      <ChatbotWidget />
      <main>
        <Navbar />
        <HeroSection />
        <AtlasSection />
      </main>
    </MotionProvider>
  );
}
