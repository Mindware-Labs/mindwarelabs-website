import { BrainVisual } from "./brain/BrainVisual";
import { HeroContent } from "./HeroContent";
import { newsreader } from "./newsreader";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";
import light from "./light.module.css";
import phone from "./phone.module.css";

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero({ hero }: { hero: Messages["hero"] }) {
  return (
    <section aria-labelledby="hero-title" className={`home-hero ${styles.stage} ${phone.stage} ${styles.opening} ${newsreader.variable}`}>
      <div aria-hidden="true" className={light.luzScene}>
        <div className={light.luzField}>
          <div className={light.luzAccent} />
          <div className={light.luzBeam} />
        </div>
      </div>
      <div className={`${styles.hero} ${phone.hero}`}>
        <HeroContent hero={hero} />
        <div className={`${styles.visualCell} ${phone.visual}`}>
          <BrainVisual />
        </div>
      </div>
    </section>
  );
}
