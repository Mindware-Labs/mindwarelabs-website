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
    <section aria-labelledby="hero-title" className={`home-hero ${styles.stage} ${styles.opening} ${newsreader.variable}`}>
      <div aria-hidden="true" className={light.luzScene}>
        <div className={light.luzField}>
          <div className={light.luzAccent} />
          <div className={light.luzBeam} />
        </div>
      </div>
      <div className={styles.hero}>
        <HeroContent hero={hero} />
        <div className={styles.visualCell}>
          <BrainVisual />
        </div>
      </div>
    </section>
  );
}
