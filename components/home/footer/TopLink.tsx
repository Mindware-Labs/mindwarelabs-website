"use client";

import { Disc } from "../projects/controls/Arrow";
import arrow from "../projects/controls/arrow.module.css";
import surface from "../projects/controls/control.module.css";
import { shoot } from "../projects/wall/turn";
import { travel } from "../travel";
import styles from "./top.module.css";

/* La flecha del muro, hacia arriba. */
export function TopLink({ label, className }: { label: string; className: string }) {
  return (
    <a
      href="#top"
      aria-label={label}
      data-top=""
      className={`${surface.control} ${arrow.round} ${styles.up} ${className}`}
      onClick={(event) => {
        shoot(event.currentTarget);
        travel(event);
      }}
    >
      <Disc />
    </a>
  );
}
