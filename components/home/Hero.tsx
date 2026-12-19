import { cn } from "@/lib/utils";
import { HeroContent } from "./HeroContent";
import { HeroPlaceholder } from "./HeroPlaceholder";
import styles from "./hero.module.css";

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero() {
  return (
    <section aria-labelledby="hero-title" className={cn("home-hero", styles.stage)}>
      <div className={styles.hero}>
        <HeroContent />
        <HeroPlaceholder />
      </div>
    </section>
  );
}
