"use client";

import { useEffect, useRef } from "react";
import styles from "./matter.module.css";

const MARK = "/images/logos/logo_transparent_background.png";

/* Lee el símbolo del logo (la parte izquierda, sin el nombre). */
async function readMark() {
  try {
    const image = new Image();
    image.src = MARK;
    await image.decode();
    const canvas = document.createElement("canvas");
    const side = image.naturalHeight * 0.76;
    canvas.width = canvas.height = 420;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context?.drawImage(image, image.naturalWidth * 0.05, image.naturalHeight * 0.12, side, side, 0, 0, 420, 420);
    return context?.getImageData(0, 0, 420, 420) ?? null;
  } catch {
    return null;
  }
}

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
      const [{ createStage }, points, mark] = await Promise.all([
        import("./stage"),
        fetch("/media/hero/brain-points.bin").then((response) => response.arrayBuffer()),
        readMark(),
      ]);
      if (cancelled) return;
      stop = createStage({
        canvas, points, mark,
        calm: motion.matches,
        light: window.matchMedia("(pointer: coarse), (width < 48rem)").matches,
        onReady: () => { root.dataset.matterReady = ""; },
        onLost: end,
      });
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
