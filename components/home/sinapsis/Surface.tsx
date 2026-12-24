import type { ReactNode } from "react";
import styles from "./sinapsis.module.css";
import type { Layers } from "./use-sinapsis";

/* Lo que se ve del botón principal: superficie, reflejo, ondas, etiqueta y el
   círculo blanco con su icono. */
export function Surface({ layers, icon, children }: { layers: Layers; icon: ReactNode; children: ReactNode }) {
  const { sheen, waves, chip, illuminate } = layers;
  return (
    <span className={styles.surface}>
      <span ref={sheen} aria-hidden="true" className={styles.sheen} />
      <span ref={waves} aria-hidden="true" className={styles.waves} />
      {children}
      <span
        ref={chip}
        aria-hidden="true"
        className={styles.chip}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.animationName.includes("connect")) illuminate();
          if (event.animationName.includes("chipFire")) delete event.currentTarget.dataset.fire;
        }}
      >
        {icon}
      </span>
    </span>
  );
}
