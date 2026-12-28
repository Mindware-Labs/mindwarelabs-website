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
export function measureTravel(root: HTMLElement) {
  const stage = root.firstElementChild as HTMLElement;
  const height = stage.offsetHeight;
  const whole = root.offsetHeight - height;
  if (whole < 1) return null;
  const pin = parseFloat(getComputedStyle(stage).top) || 0;
  const start = root.getBoundingClientRect().top + (globalThis.scrollY ?? 0) - pin;
  const last = root.querySelectorAll("[data-panel]").length - 1;
  if (last < 1) return null;
  const rest = parseFloat(getComputedStyle(root).getPropertyValue("--pause")) || 0;
  const step = whole / (last + rest);
  const stopAt = (index: number) => index * step;
  return (y: number) => {
    const offset = y - start;
    return {
      offset, stopAt,
      pinned: offset >= -1 && offset <= whole + 1,
      outside: offset < -height || offset > whole + height,
      index: Math.max(0, Math.min(last, Math.round(offset / step))),
    };
  };
}

export function readTravel(root: HTMLElement) {
  return measureTravel(root)?.(globalThis.scrollY ?? 0) ?? null;
}

/* Con desplazamiento suave, Motion.tsx hace el salto: si no, Lenis terminaría su
   recorrido anterior y desharía el giro. */
function jump(top: number) {
  const event = new CustomEvent("pagejump", { detail: top, cancelable: true });
  if (window.dispatchEvent(event)) window.scrollTo({ top, behavior: "instant" });
}

/* Lleva la página a la parada del proyecto. Si el escenario aún no está fijo,
   el salto se vería: devuelve `false` y se hace al llegar. */
function place(root: HTMLElement, position: number, travel: ReturnType<typeof readTravel>) {
  if (!travel) return true;
  if (!travel.pinned) return false;
  const index = projectIndex(position, root.querySelectorAll("[data-panel]").length);
  if (travel.index !== index) {
    jump(window.scrollY + travel.stopAt(index) - travel.offset);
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
    const travel = readTravel(root);
    position.current = turnTo(root, position.current, target);
    pending.current = !place(root, position.current, travel);
  };

  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const count = root.querySelectorAll("[data-panel]").length;
    let timer = 0;
    let pinned = false;
    let measured = false;
    // Durante el desplazamiento solo hace falta la posición de la ventana.
    let locate = measureTravel(root);

    const follow = () => {
      /* El ancla mueve la página antes de la primera medida: con la anterior, el
         muro giraría a otro proyecto. */
      if (!measured) return;
      const travel = locate?.(window.scrollY);
      pinned = travel?.pinned ?? false;
      if (!travel) return;
      if (pending.current) {
        if (pinned) pending.current = !place(root, position.current, travel);
        return;
      }
      if (travel.outside) {
        clearTimeout(timer);
        timer = 0;
        if (travel.index !== projectIndex(position.current, count)) {
          atOnce(root, () => { position.current = turnTo(root, position.current, travel.index); });
        }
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
      if (pending.current) pending.current = !place(root, position.current, travel);
      else if (travel) position.current = turnTo(root, position.current, travel.index);
    });
    const leave = register("#projects", { arrive });

    /* La primera medida respeta la posición que restaura el navegador. Al
       volver de un artículo, la página llega al inicio del muro y va a la
       parada de su proyecto. Si la ventana cambia, se conserva el proyecto. */
    const resize = new ResizeObserver(() => {
      root.style.setProperty("--stage-height", `${(root.firstElementChild as HTMLElement).offsetHeight}px`);
      locate = measureTravel(root);
      pending.current ||= measured ? pinned : returning && locate?.(window.scrollY).index === 0;
      measured = true;
      follow();
    });
    resize.observe(root);
    resize.observe(root.firstElementChild!);
    /* Cualquier sección anterior puede cambiar de alto y mover el muro. */
    const main = root.closest("main");
    if (main) resize.observe(main);
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      leave();
      resize.disconnect();
      window.removeEventListener("scroll", follow);
      clearTimeout(timer);
    };
  }, [track, returning]);

  /* El navegador desplaza la página para mostrar lo que recibe el foco y, con el
     escenario fijo, acaba en otra parada: el proyecto cambiaría y el enlace
     enfocado desaparecería. La página va a la parada de su proyecto. */
  const hold = () => {
    pending.current = true;
    requestAnimationFrame(() => {
      const root = track.current;
      const travel = root && readTravel(root);
      pending.current = false;
      if (root && travel) jump(window.scrollY + travel.stopAt(projectIndex(position.current, root.querySelectorAll("[data-panel]").length)) - travel.offset);
    });
  };

  return { position, goTo, hold };
}
