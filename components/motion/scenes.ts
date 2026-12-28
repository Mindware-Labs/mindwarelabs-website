/* Cálculos que comparten la coreografía, la cabecera y las partículas. */

/* Apertura del portal, de 0 a 1, según el avance de la inmersión del hero. */
export const PORTAL = { from: 0.2, to: 0.56 };
export function portalAt(progress: number, lead = 0) {
  const t = Math.min(1, Math.max(0, (progress + lead - PORTAL.from) / (PORTAL.to - PORTAL.from)));
  return t ** 1.9;
}

/* Avance de la inmersión en el que la nube releva al cerebro del hero. */
export const HANDOFF = 0.1;

/* Cambio de luz entre etapas de Proceso: altura de la ventana, de 0 a 1, a la
   que está el borde de la etapa que entra cuando empieza y cuando termina. */
export const TURN = { from: 0.64, to: 0.36 };
/* La última luz es la de Proyectos: termina justo cuando la sección asoma. */
export const LAST_TURN = { from: 1.22, to: 0.98 };
export function turnAt(edge: number) {
  return Math.min(1, Math.max(0, (TURN.from - edge) / (TURN.from - TURN.to)));
}

/* El reposo entre paneles de Servicios es un margen. */
const marginOf = (element: Element) => parseFloat(getComputedStyle(element).marginTop) || 0;

/* Posición en el documento. Un panel `sticky` ya pegado mide donde se ve,
   no donde está: se reconstruye a partir de los hermanos anteriores. */
export function pageTop(element: Element): number {
  const parent = element.parentElement;
  if (!parent || getComputedStyle(element).position !== "sticky") return element.getBoundingClientRect().top + window.scrollY;
  let top = pageTop(parent);
  for (const sibling of parent.children) {
    if (sibling === element) break;
    top += (sibling as HTMLElement).offsetHeight + marginOf(sibling);
  }
  return top + marginOf(element);
}

/* La inmersión: dónde empieza el hero a quedarse fijo y cuánto dura. */
export function diveSpan() {
  const scene = document.querySelector<HTMLElement>("[data-dive]");
  const pinned = scene?.firstElementChild as HTMLElement | null | undefined;
  if (!scene || !pinned) return null;
  const top = scene.getBoundingClientRect().top + window.scrollY;
  return { pinned, start: top + Math.max(0, pinned.offsetHeight - window.innerHeight), hold: scene.offsetHeight - pinned.offsetHeight };
}
