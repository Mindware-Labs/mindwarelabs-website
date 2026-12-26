import { type RefObject, useEffect, useRef } from "react";
import { atOnce, register } from "../../passage/stops";
import { projectIndex } from "../rotation";
import { turnTo } from "./turn";

/* Pausa entre dos giros cuando un desplazamiento rápido salta varias paradas:
   el muro pasa por cada proyecto y no queda vacío a mitad de camino. */
const STEP_PAUSE = 160;

/* Recorrido fijo del escenario, en píxeles, y cuánto se ha avanzado. Las paradas
   ocupan todo menos el descanso final, `--pause`, que se mide en tramos. Sin
   recorrido (ventanas muy bajas) devuelve `null` y el muro no sigue la página. */
export function readTravel(root: HTMLElement) {
  const stage = root.firstElementChild as HTMLElement;
  const whole = root.offsetHeight - stage.offsetHeight;
  if (whole < 1) return null;
  const pin = parseFloat(getComputedStyle(stage).top) || 0;
  const offset = pin - root.getBoundingClientRect().top;
  const last = root.querySelectorAll("[data-panel]").length - 1;
  const rest = parseFloat(getComputedStyle(root).getPropertyValue("--pause")) || 0;
  const length = whole * last / (last + rest);
  return {
    offset,
    pinned: offset >= -1 && offset <= whole + 1,
    index: Math.round(Math.max(0, Math.min(1, offset / length)) * last),
    stopAt: (index: number) => (index / last) * length,
  };
}

/* Lleva la página a la parada del proyecto. Si el escenario aún no está fijo,
   el salto se vería: devuelve `false` y se hace al llegar. */
function place(root: HTMLElement, position: number) {
  const travel = readTravel(root);
  if (!travel) return true;
  if (!travel.pinned) return false;
  const index = projectIndex(position, root.querySelectorAll("[data-panel]").length);
  if (travel.index !== index) {
    window.scrollTo({ top: window.scrollY + travel.stopAt(index) - travel.offset, behavior: "instant" });
  }
  return true;
}

/* Une la página y el muro: cada tramo de desplazamiento es un proyecto. Los
   puntos, el arrastre y el teclado giran el muro y colocan la página en la
   misma parada. Como el escenario está fijo, ese salto no se ve. */
export function useScrollTurn(track: RefObject<HTMLDivElement | null>, initial: number, returning: boolean) {
  /* Crece con cada vuelta. `rotation.ts` traduce la posición a un proyecto. */
  const position = useRef(initial);
  /* El muro manda: la página debe ir a su parada en cuanto quede fijo. */
  const pending = useRef(false);

  const goTo = (target: number) => {
    const root = track.current;
    if (!root) return;
    position.current = turnTo(root, position.current, target);
    pending.current = !place(root, position.current);
  };

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const count = root.querySelectorAll("[data-panel]").length;
    let timer = 0;
    let pinned = false;
    let measured = false;

    const follow = () => {
      const travel = readTravel(root);
      pinned = travel?.pinned ?? false;
      if (!travel) return;
      if (pending.current) {
        if (pinned) pending.current = !place(root, position.current);
        return;
      }
      if (timer) return;
      const step = Math.sign(travel.index - projectIndex(position.current, count));
      if (!step) return;
      position.current = turnTo(root, position.current, position.current + step);
      timer = window.setTimeout(() => { timer = 0; follow(); }, STEP_PAUSE);
    };

    /* Desde otra sección se llega sin recorrido: el muro ya está en su sitio, con
       la captura formada, y no repasa los proyectos que quedaban en medio. */
    const arrive = () => atOnce(root, () => {
      clearTimeout(timer);
      timer = 0;
      root.dataset.seen = "";
      const travel = readTravel(root);
      if (pending.current) pending.current = !place(root, position.current);
      else if (travel) position.current = turnTo(root, position.current, travel.index);
    });
    const leave = register("#projects", { arrive });

    /* La primera medida respeta la posición que restaura el navegador. Al
       volver de un artículo, la página llega al inicio del muro y va a la
       parada de su proyecto. Si la ventana cambia, se conserva el proyecto. */
    const resize = new ResizeObserver(() => {
      root.style.setProperty("--stage-height", `${(root.firstElementChild as HTMLElement).offsetHeight}px`);
      pending.current ||= measured ? pinned : returning && readTravel(root)?.index === 0;
      measured = true;
      follow();
    });
    resize.observe(root);
    resize.observe(root.firstElementChild!);
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      leave();
      resize.disconnect();
      window.removeEventListener("scroll", follow);
      clearTimeout(timer);
    };
  }, [track, returning]);

  return { position, goTo };
}
