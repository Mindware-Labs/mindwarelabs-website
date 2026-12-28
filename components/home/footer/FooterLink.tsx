"use client";

import { passage } from "../passage/passage";
import styles from "./link.module.css";

/* La etiqueta y, al señalarla, una fibra que sale de su primera letra. Lleva a
   su sección sin recorrer las que hay en medio. */
export function FooterLink({ href, children }: { href: string; children: string }) {
  return <a href={href} className={styles.link} {...passage}><span>{children}</span></a>;
}
