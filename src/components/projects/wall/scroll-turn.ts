import { atOnce, register } from "../../../scripts/passage/stops";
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

/* Lleva la página a la parada del proyecto. Si el escenario aún no está fijo,
   el salto se vería: devuelve `false` y se hace al llegar. */
function place(root: HTMLElement, position: number, travel: ReturnType<typeof readTravel>) {
  if (!travel) return true;
  if (!travel.pinned) return false;
  const index = projectIndex(position, root.querySelectorAll("[data-panel]").length);
  if (travel.index !== index) {
    window.scrollTo({ top: window.scrollY + travel.stopAt(index) - travel.offset, behavior: "instant" });
  }
  return true;
}

/* Hasta que la página termina de cargar, el navegador la devuelve al ancla en cada
   fotograma y se lleva el foco. Solo lo deja si la persona desplaza la página. */
const GESTURES = ["wheel", "touchstart", "keydown", "pointerdown"];

export function anchored(task: () => void) {
  if (document.readyState === "complete") return task();
  const ready = new AbortController();
  const { signal } = ready;
  const finish = () => {
    if (signal.aborted) return;
    ready.abort();
    task();
  };
  window.addEventListener("load", () => setTimeout(finish), { signal });
  for (const gesture of GESTURES) window.addEventListener(gesture, finish, { signal, passive: true });
}

/* Une la página y el muro: cada tramo de desplazamiento es un proyecto. Los
   puntos, el arrastre y el teclado giran el muro y colocan la página en la
   misma parada. Como el escenario está fijo, ese salto no se ve. */
export function mountScrollTurn(root: HTMLElement, initial: number, returning: boolean) {
  /* Crece con cada vuelta. `rotation.ts` traduce la posición a un proyecto. */
  let position = initial;
  /* El muro manda: la página debe ir a su parada en cuanto quede fijo. */
  let pending = false;

  const goTo = (target: number) => {
    const travel = readTravel(root);
    position = turnTo(root, position, target);
    pending = !place(root, position, travel);
  };

  const count = root.querySelectorAll("[data-panel]").length;
  let timer = 0;
  let pinned = false;
  let measured = false;
  /* Al volver, el proyecto ya está delante: se espera a que el ancla suelte la página. */
  let held = returning;
  // Durante el desplazamiento solo hace falta la posición de la ventana.
  let locate = measureTravel(root);

  const follow = () => {
    if (held) return;
    const travel = locate?.(window.scrollY);
    pinned = travel?.pinned ?? false;
    if (!travel) return;
    if (pending) {
      if (pinned) pending = !place(root, position, travel);
      return;
    }
    if (travel.outside) {
      clearTimeout(timer);
      timer = 0;
      if (travel.index !== projectIndex(position, count)) {
        atOnce(root, () => { position = turnTo(root, position, travel.index); });
      }
      return;
    }
    if (timer) return;
    const step = Math.sign(travel.index - projectIndex(position, count));
    if (!step) return;
    position = turnTo(root, position, position + step);
    timer = window.setTimeout(() => { timer = 0; follow(); }, STEP_PAUSE);
  };

  /* Desde otra sección se llega sin recorrido: el muro ya está en su sitio, con
     la captura formada, y no repasa los proyectos que quedaban en medio. */
  const arrive = () => atOnce(root, () => {
    clearTimeout(timer);
    timer = 0;
    root.dataset.seen = "";
    const travel = readTravel(root);
    if (pending) pending = !place(root, position, travel);
    else if (travel) position = turnTo(root, position, travel.index);
  });
  register("#projects", { arrive });

  /* La primera medida respeta la posición que restaura el navegador. Al
     volver de un artículo, la página llega al inicio del muro y va a la
     parada de su proyecto. Si la ventana cambia, se conserva el proyecto. */
  const measure = () => {
    root.style.setProperty("--stage-height", `${(root.firstElementChild as HTMLElement).offsetHeight}px`);
    locate = measureTravel(root);
    if (held) return;
    pending ||= measured ? pinned : returning && locate?.(window.scrollY).index === 0;
    measured = true;
    follow();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(root);
  resize.observe(root.firstElementChild!);
  const hero = root.closest("section")?.previousElementSibling;
  if (hero) resize.observe(hero);
  window.addEventListener("scroll", follow, { passive: true });
  if (returning) anchored(() => {
    held = false;
    measure();
  });

  return { position: () => position, goTo };
}
