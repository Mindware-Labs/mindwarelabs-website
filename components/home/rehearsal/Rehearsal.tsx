"use client";

import { useEffect } from "react";
import { rehearse } from "./rehearse";

/* Después de la entrada del texto, solo en una pestaña que siga en la portada. */
const OPENING = 1500;
const READY = "mindware:paint:v2";

function prepared() {
  try { return sessionStorage.getItem(READY) === "1"; }
  catch { return false; }
}

/* El navegador guarda los programas gráficos. Una pasada completa por pestaña
   basta incluso al volver desde los artículos. */
export function Rehearsal() {
  useEffect(() => {
    if (prepared() || matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    const done = new AbortController();
    const { signal } = done;
    // En táctil solo se adelanta el primer giro. Clonar también la ficha,
    // los controles, el formulario y el pie competía con el primer gesto.
    const touch = matchMedia("(pointer: coarse)").matches;
    const start = async () => {
      if (await rehearse(done, touch ? 1800 : OPENING, touch)) {
        try { sessionStorage.setItem(READY, "1"); }
        catch { /* El almacenamiento es opcional. */ }
      }
    };
    if (document.readyState === "complete") void start();
    else window.addEventListener("load", start, { once: true, signal });
    return () => done.abort();
  }, []);

  return null;
}
