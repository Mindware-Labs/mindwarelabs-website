import type { ReactNode } from "react";
import styles from "./visuals.module.css";

/* Tablero de 64 × 40 em centrado en su marco. Todo se mide en em, así que la
   interfaz escala como una imagen. El fondo llena lo que sobre. */
export function Scene({ ground, children }: { ground: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className={`${styles.scene} ${ground}`}>
      <div className={styles.board}>{children}</div>
    </div>
  );
}
