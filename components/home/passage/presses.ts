import type { MouseEvent as Press } from "react";
import type { Dissolve } from "./dissolve";

/* Mientras una vista releva a la otra, lo que se ve y lo que recibe el puntero no
   coinciden. */

/* La segunda pulsación de un doble clic: cuánto tarda como mucho, en
   milisegundos, y a qué distancia de la primera cae, en píxeles. */
const DOUBLE = 500;
const NEAR = 24;

const repeat = (event: MouseEvent, target: Element) => target.dispatchEvent(new MouseEvent("click", event));

/* El ratón elige destino al apretar, y durante la fusión solo encuentra la imagen
   de la página. El clic se entrega a lo que hay debajo. */
function deliver(event: MouseEvent) {
  const under = document.elementFromPoint(event.clientX, event.clientY);
  if (event.target !== document.documentElement || !under || under === event.target) return;
  under.closest<HTMLElement>("a, button, input, textarea, summary")?.focus({ preventScroll: true });
  repeat(event, under);
}

/* Dónde están los enlaces del menú o del pie antes de que la página se mueva. */
export const linksBeside = (link: Element) => Array.from(link.closest("[data-footer], header nav")?.querySelectorAll("a") ?? [], (link) => ({ link, box: link.getBoundingClientRect() }));

/* Atiende a lo que se pulse durante el cambio. Mientras se ve la vista anterior
   solo responden los enlaces de su menú. Después, pulsar termina la fusión. */
export function attend({ detail, clientX, clientY }: Press, links: ReturnType<typeof linksBeside>, dissolve: Dissolve) {
  const listening = new AbortController();
  const stop = () => listening.abort();
  const doubled = new Promise((done) => setTimeout(done, DOUBLE));
  Promise.allSettled([dissolve.finished, doubled]).then(stop);
  let early = false;

  const handle = (event: MouseEvent) => {
    const { type, clientX: x, clientY: y } = event;
    /* Enter no tiene un punto en la pantalla. */
    if (type === "click" && !event.detail) return;
    if (type === "pointerdown") early = dissolve.leaving();
    const twice = detail > 0 && Math.hypot(x - clientX, y - clientY) <= NEAR;
    if (!twice && !early) {
      if (type !== "pointerdown") return;
      dissolve.skip();
      window.addEventListener("click", deliver, { capture: true, once: true });
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    if (twice || type !== "click") return;
    const seen = links.find(({ box }) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom);
    if (!seen) return;
    stop();
    repeat(event, seen.link);
  };
  for (const type of ["pointerdown", "mousedown", "click"] as const) window.addEventListener(type, handle, { capture: true, signal: listening.signal });
}
