"use client";

import type { MouseEvent } from "react";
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

/* Lleva a una sección de la misma página. El desplazamiento es suave si se
   permite el movimiento, y el teclado y los lectores continúan desde su título.
   Sin JavaScript queda el ancla del navegador. */
function travel(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const { hash } = event.currentTarget;
  const section = document.getElementById(hash.slice(1));
  if (!section) return;
  event.preventDefault();
  if (location.hash !== hash) history.pushState(null, "", hash);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  section.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
}

export function SinapsisCta({ label, href }: { label: string; href: `#${string}` }) {
  const { control, layers } = useSinapsis();
  return (
    <a href={href} className={styles.cta} onClick={travel} {...control}>
      <Surface layers={layers} icon={<SynapseChat />}><span>{label}</span></Surface>
    </a>
  );
}
