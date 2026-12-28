"use client";

import type { FocusEvent, PointerEvent } from "react";
import { passage } from "../passage/passage";
import { Surface } from "./Surface";
import styles from "./sinapsis.module.css";
import { useSinapsis } from "./use-sinapsis";

function SynapseChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.icon}>
      <path className={styles.bubble} d="M5.25 13.45A8.1 6.5 0 1 1 8.6 16.14" />
      <circle cx="4.75" cy="18.25" r="1.55" fill="currentColor" />
      <path className={styles.fiber} d="M9.2 10.4H15.6" />
      <g className={styles.dots}>
        <circle cx="9.2" cy="10.4" r="1.6" />
        <circle cx="12.4" cy="10.4" r="1.6" />
        <circle cx="15.6" cy="10.4" r="1.6" />
      </g>
    </svg>
  );
}

/* Lleva a su sección sin recorrido, como los enlaces del pie. El puntero y el foco
   encienden el botón y, a la vez, preparan lo que hay al llegar. */
export function SinapsisCta({ label, href, tone }: { label: string; href: `#${string}` | `/${string}`; tone?: "light" }) {
  const { control, layers } = useSinapsis();
  const approach = {
    onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => { control.onPointerEnter(event); passage.onPointerEnter(event); },
    onFocus: (event: FocusEvent<HTMLAnchorElement>) => { control.onFocus(event); passage.onFocus(event); },
  };
  return (
    <a href={href} className={tone ? `${styles.cta} ${styles.light}` : styles.cta} onClick={passage.onClick} {...control} {...approach}>
      <Surface layers={layers} icon={<SynapseChat />}><span>{label}</span></Surface>
    </a>
  );
}
