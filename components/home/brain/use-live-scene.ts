import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { SURFACE_URL } from "./scene/config";

const LIVE_MEDIA = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function watchLiveMedia(update: () => void) {
  const query = window.matchMedia(LIVE_MEDIA);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function supportsWebgl() {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

/* Decide si se carga la escena y si está en marcha.
   `live`: puntero fino y movimiento permitido.
   `mounted`: además terminó la entrada y hay WebGL 2.
   `running`: la pieza está en pantalla y la pestaña, delante. */
export function useLiveScene(visual: RefObject<HTMLElement | null>, stage: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const live = useSyncExternalStore(
    watchLiveMedia,
    () => window.matchMedia(LIVE_MEDIA).matches,
    () => false,
  );
  const running = visible && foreground;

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

  useEffect(() => {
    if (!live || !running || webgl !== null) return;
    /* Crear el contexto y compilar la escena puede ocupar los primeros
       fotogramas. El póster ya está en su pose final al hacer el relevo.
       Si la página se hidrató tarde, no se añade ninguna espera. */
    let cancelled = false;
    const opening = stage.current?.getAnimations?.() ?? [];
    Promise.allSettled(opening.map((animation) => animation.finished)).then(() => {
      if (cancelled) return;
      const supported = supportsWebgl();
      /* El modelo se pide a la vez que el código que lo dibuja. */
      if (supported) preload(SURFACE_URL, { as: "fetch", crossOrigin: "anonymous" });
      setWebgl(supported);
    });
    return () => { cancelled = true; };
  }, [live, running, stage, webgl]);

  return { live, mounted: live && webgl === true, running };
}
