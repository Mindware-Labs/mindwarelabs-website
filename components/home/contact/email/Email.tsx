"use client";

import { ArrowUpRight } from "lucide-react";
import { type AnimationEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import styles from "./email.module.css";

/* Dos hojas. Al copiar, la de delante sale y deja la marca. */
function Sheets() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" aria-hidden="true">
      <g className={styles.sheets}>
        <path d="M9.4 6.6V6a1.6 1.6 0 0 1 1.6-1.6h7A1.6 1.6 0 0 1 19.6 6v7a1.6 1.6 0 0 1-1.6 1.6h-.6" />
        <rect className={styles.front} x="4.4" y="9.4" width="10.2" height="10.2" rx="1.6" />
      </g>
      <path className={styles.check} d="m7 12.6 3.6 3.6L17.4 8.6" pathLength="1" strokeWidth="1.5" />
    </svg>
  );
}

/* El correo, como enlace, y un botón para copiarlo. */
export function Email({ address, direct, copy, copied }: { address: string; direct: string; copy: string; copied: string }) {
  const link = useRef<HTMLSpanElement>(null);
  /* Cuenta las copias: cada una repite el aviso. */
  const [times, setTimes] = useState(0);

  const write = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setTimes((count) => count + 1);
    } catch {
      /* Sin permiso, el correo queda seleccionado para copiarlo a mano. */
      getSelection()?.selectAllChildren(link.current!);
    }
  };
  const settle = (event: AnimationEvent) => { if (event.target === event.currentTarget) setTimes(0); };

  return (
    <div data-direct="" className={styles.email}>
      <a href={`mailto:${address}`} className={styles.address}>
        <span className={styles.prompt}>{direct}</span>
        <span className={styles.link}><span ref={link}>{address}</span><ArrowUpRight aria-hidden="true" /></span>
      </a>
      <Button className={styles.copy} aria-label={copy} data-copied={times ? "" : undefined} onClick={write}>
        <Sheets />
        <span className={styles.caption}>{copy}</span>
        <span className={styles.status}>
          {times > 0 && <span key={times} onAnimationEnd={settle}>{copied}</span>}
        </span>
      </Button>
      <span role="status" className="sr-only">{times ? copied : ""}</span>
    </div>
  );
}
