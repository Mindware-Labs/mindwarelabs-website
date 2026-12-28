import { type ComponentType, type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { calm } from "../calm";
import { register } from "../passage/stops";
import type { BrainCanvasProps } from "./BrainCanvas";
import { showPoster } from "./entrance";
import { supportsWebgl } from "./scene/context";
import { SURFACE_URL } from "./scene/surface-url";

const LIVE_MEDIA = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function watchLiveMedia(update: () => void) {
  const query = window.matchMedia(LIVE_MEDIA);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

/* Decide si se carga la escena y si está en marcha.
   `live`: puntero fino y movimiento permitido.
   `Canvas`: la escena, cuando ha llegado su código y hay WebGL 2. Se pide aquí
   y no con `lazy`: React retiene hasta 300 ms lo que llega por `Suspense`.
   `running`: la pieza está en pantalla y la pestaña, delante.
   Si la página se abrió más abajo, la escena se adelanta al señalar un enlace al
   principio: en pausa dibuja la pieza ya formada. */
export function useLiveScene(visual: RefObject<HTMLElement | null>, stage: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [relieved, setRelieved] = useState(false);
  const [called, setCalled] = useState(false);
  const [Canvas, setCanvas] = useState<ComponentType<BrainCanvasProps> | null>(null);
  const [failed, setFailed] = useState(false);
  const live = useSyncExternalStore(
    watchLiveMedia,
    () => window.matchMedia(LIVE_MEDIA).matches,
    () => false,
  );
  const running = visible && foreground && !relieved;

  /* Al empezar la inmersión se queda quieto (Motion.tsx marca `data-relieved`):
     nunca se dibujan a la vez las dos escenas. */
  useEffect(() => {
    const cell = visual.current?.closest<HTMLElement>("[data-hero-visual]");
    if (!cell) return;
    const sync = () => setRelieved(cell.dataset.relieved !== undefined);
    const observer = new MutationObserver(sync);
    observer.observe(cell, { attributeFilter: ["data-relieved"] });
    sync();
    return () => observer.disconnect();
  }, [visual]);

  useEffect(() => {
    const element = visual.current;
    if (!live || !element) return;
    const syncForeground = () => setForeground(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    syncForeground();
    observer.observe(element);
    document.addEventListener("visibilitychange", syncForeground);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncForeground);
    };
  }, [live, visual]);

  useEffect(() => register("#top", { approach: () => setCalled(true) }), []);

  useEffect(() => {
    if (!live || !(running || called) || Canvas || failed) return;
    /* La escena forma la pieza con su propio grano: se pide cuanto antes, y el
       modelo a la vez que el código que lo dibuja. */
    const controller = new AbortController();
    const { signal } = controller;
    const calmed = calm(signal).then(() => {
      if (signal.aborted) return;
      if (!supportsWebgl()) throw new Error("Sin WebGL 2");
      preload(SURFACE_URL, { as: "fetch", crossOrigin: "anonymous" });
    });
    Promise.all([import("./BrainCanvas"), calmed]).then(([{ default: Scene }]) => {
      if (!signal.aborted) setCanvas(() => Scene);
    }).catch(() => {
      if (signal.aborted) return;
      showPoster(stage.current);
      setFailed(true);
    });
    return () => controller.abort();
  }, [Canvas, called, failed, live, running, stage]);

  return { live, Canvas: live ? Canvas : null, running };
}
