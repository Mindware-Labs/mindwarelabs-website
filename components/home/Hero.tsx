import localFont from "next/font/local";
import { BrainVisual } from "./brain/BrainVisual";
import { HeroContent } from "./HeroContent";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";
import light from "./light.module.css";

const newsreader = localFont({
  src: "../../app/fonts/newsreader-latin-italic.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
  adjustFontFallback: "Times New Roman",
});

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero({ hero }: { hero: Messages["hero"] }) {
  return (
    <div data-dive className={`${styles.dive} ${newsreader.variable}`}>
      <section aria-labelledby="hero-title" className={`home-hero ${styles.stage} ${styles.opening}`}>
        <div className={styles.hero}>
          <HeroContent hero={hero} />
          <div data-hero-visual className={styles.visualCell}>
            <BrainVisual />
          </div>
        </div>
      </section>
      {/* Capa aparte: el hero fijo crea su propio apilamiento y, con la luz
          dentro, taparía el lienzo de partículas. */}
      <div aria-hidden="true" className={styles.backdrop}>
        <div className={`${styles.ground} ${styles.opening}`}>
          <div className={light.luzScene}>
            <div className={light.luzField}>
              <div className={light.luzAccent} />
              <div className={light.luzBeam} />
            </div>
          </div>
          {/* Portal por el que se entra en el cerebro (Motion.tsx). */}
          <div className={styles.portal}><i data-portal="0.07" /><i data-portal="0.035" /><i data-portal="0" /></div>
        </div>
      </div>
    </div>
  );
}
