import { type RefObject, useEffect } from "react";

/* Mientras nadie se mueve por la página solo se pide la captura que está
   delante. Las demás, y la onda de las pantallas en reposo, se descargan con el
   primer gesto o al asomar el muro: así no compiten con la portada. */
export function useSupply(track: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = track.current;
    if (!root || root.dataset.near !== undefined) return;
    const done = new AbortController();
    const bring = () => {
      root.dataset.near = "";
      done.abort();
      arrival.disconnect();
    };
    /* Sin el margen, tocar el borde de la ventana ya contaría como verse. */
    const arrival = new IntersectionObserver(([{ isIntersecting }]) => { if (isIntersecting) bring(); }, { rootMargin: "-1px 0px" });
    arrival.observe(root);
    for (const type of ["pointermove", "touchstart", "keydown"]) {
      window.addEventListener(type, bring, { passive: true, signal: done.signal });
    }
    return () => {
      done.abort();
      arrival.disconnect();
    };
  }, [track]);
}
