"use client";

import { Disc } from "../projects/controls/Arrow";
import arrow from "../projects/controls/arrow.module.css";
import surface from "../projects/controls/control.module.css";
import { passage } from "../passage/passage";
import { shoot } from "../projects/wall/turn";
import styles from "./top.module.css";

/* La flecha del muro, hacia arriba. Funde el pie con la portada, sin recorrido. */
export function TopLink({ label, className }: { label: string; className: string }) {
  return (
    <a
      href="#top"
      aria-label={label}
      data-top=""
      className={`${surface.control} ${arrow.round} ${styles.up} ${className}`}
      {...passage}
      onClick={(event) => {
        shoot(event.currentTarget);
        passage.onClick(event);
      }}
    >
      <Disc />
    </a>
  );
}
