import { calm } from "../../scripts/calm";
import { register } from "../../scripts/passage/stops";
import { showPoster } from "./entrance";
import { supportsWebgl } from "./scene/context";
import { loadSurface } from "./scene/load-surface";
import { restingPointer } from "./scene/pointer";

const LIVE_MEDIA = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/* La iluminación CSS también existe en los teléfonos sin lienzo WebGL. */
function restLight(hero: HTMLElement) {
  new IntersectionObserver((entries) => {
    hero.toggleAttribute("data-offscreen", !entries[entries.length - 1].isIntersecting);
  }).observe(hero);
}

/* El puntero sobre el lienzo, de −1 a 1 en cada eje. El lienzo sangra fuera del
   contenedor, así que se mide contra su propia capa. */
function followPointer(visual: HTMLElement, stage: HTMLElement, live: () => boolean) {
  const pointer = restingPointer();
  const locate = ({ clientX, clientY }: PointerEvent) => {
    const bounds = stage.getBoundingClientRect();
    return {
      x: ((clientX - bounds.left) / bounds.width) * 2 - 1,
      y: ((clientY - bounds.top) / bounds.height) * 2 - 1,
    };
  };
  visual.addEventListener("pointermove", (event) => {
    if (live() && event.pointerType !== "touch") Object.assign(pointer, locate(event), { inside: true });
  });
  visual.addEventListener("pointerdown", (event) => {
    if (!live() || event.pointerType === "touch" || event.button !== 0) return;
    const { x, y } = locate(event);
    Object.assign(pointer, { tapX: x, tapY: y, taps: pointer.taps + 1 });
  });
  visual.addEventListener("pointerleave", () => { Object.assign(pointer, { x: 0, y: 0, inside: false }); });
  return pointer;
}

/* Decide si se carga la escena y si está en marcha. Hace falta puntero fino y
   movimiento permitido. Corre con la pieza en pantalla y la pestaña delante. Si la
   página se abrió más abajo, se adelanta al señalar un enlace al principio: en
   pausa dibuja la pieza ya formada. */
export function mountBrain(visual: HTMLElement) {
  const stage = visual.querySelector<HTMLElement>("[data-brain-stage]")!;
  const media = window.matchMedia(LIVE_MEDIA);
  const pointer = followPointer(visual, stage, () => media.matches);
  let visible = false;
  let called = false;
  let failed = false;
  let request: AbortController | null = null;
  let run: ((running: boolean) => void) | null = null;
  const running = () => visible && !document.hidden;

  const load = () => {
    const { signal } = request = new AbortController();
    const calmed = calm(signal).then(() => {
      if (signal.aborted) return;
      if (!supportsWebgl()) throw new Error("Sin WebGL 2");
      /* El modelo se pide a la vez que el código que lo dibuja. */
      loadSurface().catch(() => {});
    });
    Promise.all([import("./live"), calmed]).then(([{ startScene }]) => {
      if (!signal.aborted) run = startScene({ stage, pointer, running, signal });
    }).catch(() => {
      if (signal.aborted) return;
      showPoster(stage);
      failed = true;
    });
  };

  const update = () => {
    const wanted = media.matches && (running() || called);
    if (run && media.matches) run(running());
    else if (request && !wanted) {
      request.abort();
      request = run = null;
    } else if (!request && wanted && !failed) load();
  };

  restLight(visual.closest<HTMLElement>(".home-hero")!);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(visual);
  document.addEventListener("visibilitychange", update);
  media.addEventListener("change", update);
  register("#top", { approach: () => { called = true; update(); } });
}
