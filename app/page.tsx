import { Hero } from "@/components/home/Hero";
import { SiteHeader } from "@/components/site/SiteHeader";

/* Home del rediseño. Por ahora: cabecera discreta y hero, los dos sobre el
   mismo fondo (`muted`), que es también el que trae horneada la imagen del hero.
   El copy sale de lib/translations.ts y el idioma de LangProvider. */
export default function Home() {
  return (
    <>
      <SiteHeader className="bg-muted" />
      <main>
        <Hero />
      </main>
    </>
  );
}
