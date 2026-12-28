"use client";

import { useEffect, useRef } from "react";
import { calm } from "@/components/home/calm";
import styles from "./matter.module.css";

/* Lo que espera la nube si nadie se desplaza: la entrada del cerebro. */
const OPENING = 2800;

function needed() {
  return new Promise<void>((done) => {
    if (window.scrollY > 0) return done();
    const ready = () => {
      clearTimeout(late);
      window.removeEventListener("scroll", ready);
      done();
    };
    const late = setTimeout(ready, OPENING);
    window.addEventListener("scroll", ready, { passive: true });
  });
}

/* Capa decorativa: el contenido no depende de ella. Three.js se descarga
   después de la entrada del hero, que tiene su propia escena, o al primer
   desplazamiento. */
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
      await needed();
      if (cancelled) return;
      await calm();
      if (cancelled) return;
      const { createStage } = await import("./stage");
      if (cancelled) return;
      const dispose = await createStage({
        canvas,
        points: new URL("/media/hero/brain-points.bin", location.href).href,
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
