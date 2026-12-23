import type { CSSProperties } from "react";
import { Capture, type Shot } from "./Capture";
import { nearestPosition } from "./rotation";
import { webSizes } from "./shots";
import styles from "./projects.module.css";

/* La captura es el panel: sin marco, sin fondo y sin barra de navegador.
   Debajo queda la pantalla en reposo, que es lo que se ve a los lados. */
export function Panel({ index, initial, eager, count, alt, web }: { index: number; initial: number; eager: boolean; count: number; alt: string; web: Shot }) {
  const slot = nearestPosition(index, initial, count);
  return (
    <div
      className={styles.panel}
      data-panel={index}
      data-side={slot < initial ? "left" : slot > initial ? "right" : undefined}
      data-active={index === initial ? "" : undefined}
      style={{ "--i": index, "--slot": slot } as CSSProperties}
    >
      <span className={styles.rest} aria-hidden="true" />
      <div role="img" aria-label={alt} className={styles.screen}>
        <Capture {...web} eager={eager} sizes={webSizes} />
      </div>
    </div>
  );
}
