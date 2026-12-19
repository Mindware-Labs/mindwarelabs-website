import { HomeHero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/home/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HomeHero />
        {/* Las secciones de la portada van aquí, después del hero. */}
      </main>
    </>
  );
}
