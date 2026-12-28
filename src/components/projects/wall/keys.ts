import { closest, openerOf, shoot } from "./turn";
import { readTravel } from "./scroll-turn";

const horizontal: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
const vertical: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 };

/* Con la tecla mantenida, el muro avanza a un ritmo que se puede seguir. */
const REPEAT_PAUSE = 240;

/* El muro está a la vista cuando su centro cae dentro de la ventana. */
function inView(root: HTMLElement) {
  const active = root.querySelector("[data-panel][data-active]");
  if (!active) return false;
  const { top, height } = active.getBoundingClientRect();
  const middle = top + height / 2;
  return middle > 0 && middle < window.innerHeight;
}

/* Las flechas del teclado pasan los proyectos mientras el muro está a la
   vista, sin enfocarlo antes. ← y → dan la vuelta completa. ↑ y ↓ siguen el
   sentido de la página: en el primero y el último la dejan continuar. En la lista
   del teléfono son todas de la página. */
export function mountKeys(root: HTMLElement, move: (step: number) => void, list: MediaQueryList) {
  let last = 0;

  window.addEventListener("keydown", (event) => {
    const step = horizontal[event.key] ?? vertical[event.key];
    if (!step || event.defaultPrevented || list.matches) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target instanceof Element ? event.target : document.body;
    if (target.closest("input, textarea, select, [contenteditable]") || !inView(root)) return;

    if (event.key in vertical) {
      if (!readTravel(root)?.pinned) return;
      const panels = root.querySelectorAll<HTMLElement>("[data-panel]");
      const edge = panels[step < 0 ? 0 : panels.length - 1];
      if (edge.dataset.active !== undefined) return;
    }

    event.preventDefault();
    if (event.repeat && event.timeStamp - last < REPEAT_PAUSE) return;
    last = event.timeStamp;
    const arrow = root.querySelector<HTMLElement>(`[data-turn="${step}"]`);
    if (arrow && !event.repeat) shoot(arrow);
    move(step);
    /* El foco acompaña: el texto del proyecto anterior ya no está. */
    if (!root.contains(target)) return;
    if (closest(target, "stop")) root.querySelector<HTMLElement>("[data-stop][data-active]")?.focus({ preventScroll: true });
    else if (closest(target, "note")) openerOf(root)?.focus({ preventScroll: true });
  });
}
