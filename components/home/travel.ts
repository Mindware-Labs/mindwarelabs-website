import type { MouseEvent } from "react";

const TOP = "#top";

/* Con una de estas teclas el enlace se abre aparte y aquí no pasa nada. */
type Keys = Pick<MouseEvent, "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;
export const opensAside = ({ metaKey, ctrlKey, shiftKey, altKey }: Keys) => metaKey || ctrlKey || shiftKey || altKey;

/* Lleva a una sección de la misma página, o a su principio. El desplazamiento es
   suave si se permite el movimiento, y el teclado y los lectores continúan desde
   su título. Sin JavaScript queda el ancla del navegador. */
export function travel(event: MouseEvent<HTMLAnchorElement>) {
  if (opensAside(event)) return;
  const { hash } = event.currentTarget;
  const section = hash === TOP ? document.body : document.getElementById(hash.slice(1));
  if (!section) return;
  event.preventDefault();
  if (location.hash !== hash) history.pushState(null, "", hash === TOP ? location.pathname + location.search : hash);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: still ? "instant" : "smooth" });
  section.querySelector<HTMLElement>(hash === TOP ? "header a" : "h2")?.focus({ preventScroll: true });
}
