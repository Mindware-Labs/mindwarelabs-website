import { cn } from "@/lib/utils";
import { BrainVisual } from "./brain/BrainVisual";
import { HeroContent } from "./HeroContent";
import styles from "./hero.module.css";

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className={cn("home-hero", styles.stage, styles.opening)}>
      <div aria-hidden="true" className={styles.luzScene}>
        <div className={styles.luzField}>
          <div className={styles.luzAccent} />
          <div className={styles.luzBeam} />
        </div>
      </div>
      <div className={styles.hero}>
        <HeroContent />
        <div className={styles.visualCell}>
          <BrainVisual />
        </div>
      </div>
    </section>
  );
}
