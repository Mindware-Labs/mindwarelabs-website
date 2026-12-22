"use client";

import { useEffect, useRef } from "react";
import styles from "./matter.module.css";

const MARK = "/images/logos/logo_transparent_background.png";

/* Capa decorativa: el contenido no depende de ella. Three.js se descarga
   después de la entrada del hero, y el póster cubre hasta el primer dibujo. */
export function Matter() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const end = () => {
      delete root.dataset.matterReady;
      stop?.();
      stop = undefined;
    };
    const start = async () => {
      const opening = document.querySelector("[data-hero-stage]")?.getAnimations() ?? [];
      await Promise.allSettled(opening.map((animation) => animation.finished));
      const { createStage } = await import("./stage");
      if (cancelled) return;
      const dispose = await createStage({
        canvas,
        points: new URL("/media/hero/brain-points.bin", location.href).href,
        mark: new URL(MARK, location.href).href,
        calm: motion.matches,
        light: window.matchMedia("(pointer: coarse), (width < 48rem)").matches,
        onReady: () => { root.dataset.matterReady = ""; },
        onLost: end,
      });
      if (cancelled) dispose();
      else stop = dispose;
    };
    /* Sin WebGL 2 queda el póster del hero y el texto de cada sección. */
    start().catch(end);
    return () => {
      cancelled = true;
      end();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={styles.canvas} />;
}
