import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { showPoster } from "./entrance";
import { SURFACE_URL } from "./scene/surface-url";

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
   `mounted`: además hay WebGL 2.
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
    /* La escena forma la pieza con su propio grano: se pide cuanto antes, y el
       modelo a la vez que el código que lo dibuja. */
    const request = requestAnimationFrame(() => {
      const supported = supportsWebgl();
      if (supported) preload(SURFACE_URL, { as: "fetch", crossOrigin: "anonymous" });
      else showPoster(stage.current);
      setWebgl(supported);
    });
    return () => cancelAnimationFrame(request);
  }, [live, running, stage, webgl]);

  return { live, mounted: live && webgl === true, running };
}
