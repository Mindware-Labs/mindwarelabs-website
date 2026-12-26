"use client";

import { useEffect } from "react";
import { rehearse } from "./rehearse";

/* Tras la carga, lo que dura la entrada de la portada. Ver «Movimiento e
   interacción» en DESIGN.md. */
const OPENING = 3000;

/* Prepara lo que hay más abajo cuando la portada ya ha terminado su entrada. */
export function Rehearsal() {
  useEffect(() => {
    const done = new AbortController();
    const { signal } = done;
    let late = 0;
    const start = () => { late = window.setTimeout(() => rehearse(done), OPENING); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true, signal });
    return () => { done.abort(); clearTimeout(late); };
  }, []);

  return null;
}
