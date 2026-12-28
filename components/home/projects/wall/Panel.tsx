import type { CSSProperties } from "react";
import { Capture, type Shot } from "../Capture";
import { nearestPosition } from "../rotation";
import { webSizes } from "../shots";
import styles from "./panel.module.css";
import resting from "./rest.module.css";

type Props = { index: number; initial: number; eager: boolean; count: number; alt: string; web: Shot; close?: Shot["avif"] };

/* La captura es el panel: sin marco, sin fondo y sin barra de navegador.
   Debajo queda la pantalla en reposo, que es lo que se ve a los lados. */
export function Panel({ index, initial, eager, count, alt, web, close }: Props) {
  const slot = nearestPosition(index, initial, count);
  return (
    <div
      className={styles.panel}
      data-panel={index}
      data-side={slot < initial ? "left" : slot > initial ? "right" : undefined}
      data-active={index === initial ? "" : undefined}
      style={{ "--i": index, "--slot": slot } as CSSProperties}
    >
      <span className={resting.rest} aria-hidden="true" />
      <div role="img" aria-label={alt} className={styles.screen}>
        <Capture {...web} close={close} eager={eager} sizes={webSizes} />
      </div>
    </div>
  );
}
