import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { HeroContent } from "./HeroContent";
import { HeroPlaceholder } from "./HeroPlaceholder";
import styles from "./hero.module.css";

type HomeHeroProps = {
  /* Clases extra del escenario, para el tratamiento de fondo. */
  className?: string;
  /* Capas decorativas del fondo, pintadas detrás del contenido. */
  backdrop?: ReactNode;
  /* Muestra el espacio reservado para el elemento visual. */
  showVisual?: boolean;
  previewCta?: boolean;
};

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero({ className, backdrop, showVisual = true, previewCta }: HomeHeroProps = {}) {
  return (
    <section aria-labelledby="hero-title" className={cn("home-hero", styles.stage, className)}>
      {backdrop}
      <div className={styles.hero}>
        <HeroContent previewCta={previewCta} />
        {showVisual ? <HeroPlaceholder /> : null}
      </div>
    </section>
  );
}
