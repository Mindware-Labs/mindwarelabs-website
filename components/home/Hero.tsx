import { BrainVisual } from "./brain/BrainVisual";
import { HeroContent } from "./HeroContent";
import { newsreader } from "./newsreader";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";
import light from "./light.module.css";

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
