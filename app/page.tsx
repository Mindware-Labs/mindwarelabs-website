import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/site/SiteHeader";

/* Home del rediseño. Por ahora: cabecera mínima y hero. El copy sale de
   lib/translations.ts y el idioma de LangProvider. */
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
      </main>
    </>
  );
}
