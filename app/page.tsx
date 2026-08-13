import MotionProvider from "@/components/MotionProvider";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import BrainSection from "@/components/BrainSection";

/* Rework en curso: la página se está reconstruyendo sección a sección y por
   ahora solo vive el hero. Los componentes de las secciones anteriores siguen
   en components/ sin usar, para reaprovecharlos o rehacerlos uno a uno. */
export default function Home() {
  return (
    <MotionProvider>
      <ChatbotWidget />
      <main>
        <Navbar />
        <HeroSection />
        <BrainSection />
      </main>
    </MotionProvider>
  );
}
