import type { MouseEvent } from "react";

/* Lo que necesita un enlace para llegar a una sección de la misma página: a cuál
   va, qué dirección deja y dónde sigue el foco. El cambio de vista está en
   `passage/`. */
const TOP = "#top";

/* Con una de estas teclas el enlace se abre aparte y aquí no pasa nada. */
type Keys = Pick<MouseEvent, "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;
export const opensAside = ({ metaKey, ctrlKey, shiftKey, altKey }: Keys) => metaKey || ctrlKey || shiftKey || altKey;

/* La sección de esta página a la que lleva un ancla, si existe. */
export const sectionOf = (hash: string) => hash === TOP ? document.body : document.getElementById(hash.slice(1));

/* La dirección cambia antes de moverse: Atrás vuelve a este punto. */
export function record(hash: string) {
  if (location.hash !== hash) history.pushState(null, "", hash === TOP ? location.pathname + location.search : hash);
}

/* El teclado y los lectores continúan desde el título, o desde el logo. Un título
   oculto no recibe el foco: tras enviar el formulario lo toma la confirmación. */
export function focusOn(section: HTMLElement, hash: string) {
  for (const title of section.querySelectorAll<HTMLElement>(hash === TOP ? "header a" : "h2")) {
    title.focus({ preventScroll: true });
    if (document.activeElement === title) return;
  }
}
