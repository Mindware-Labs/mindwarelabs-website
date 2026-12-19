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
  /* Muestra el elemento visual en la segunda celda de la composición. */
  showVisual?: boolean;
  visual?: ReactNode;
  /* Acción alternativa al botón de contacto: el CTA de Sinapsis en /fondo. */
  action?: ReactNode;
};

/* La cabecera va fuera de <main> y comparte la paleta de la portada. */
export function HomeHero({ className, backdrop, showVisual = true, visual, action }: HomeHeroProps = {}) {
  return (
    <section aria-labelledby="hero-title" className={cn("home-hero", styles.stage, className)}>
      {backdrop}
      <div className={styles.hero}>
        <HeroContent action={action} />
        {showVisual && <div className={styles.visualCell}>{visual ?? <HeroPlaceholder />}</div>}
      </div>
    </section>
  );
}
