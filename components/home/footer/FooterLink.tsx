"use client";

import { travel } from "../travel";
import styles from "./link.module.css";

/* La etiqueta y, al señalarla, una fibra que sale de su primera letra. */
export function FooterLink({ href, children }: { href: string; children: string }) {
  return <a href={href} className={styles.link} onClick={travel}><span>{children}</span></a>;
}
