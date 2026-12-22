"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { entranceOf, showPoster } from "./entrance";
import { BrainScene } from "./scene/brain-scene";
import { loadSurface } from "./scene/load-surface";
import { alignToPixelGrid } from "./scene/pixel-grid";
import type { BrainPointer } from "./scene/pointer";
import styles from "./brain.module.css";

type BrainCanvasProps = {
  pointer: RefObject<BrainPointer>;
  running: boolean;
};

/* Une la escena con React: la crea, la pausa y la libera. */
export default function BrainCanvas({ pointer, running }: BrainCanvasProps) {
  const frame = useRef<HTMLDivElement>(null);
  const scene = useRef<BrainScene | null>(null);
  const wantsToRun = useRef(running);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const failed = status === "failed";

  useEffect(() => {
    wantsToRun.current = running;
    scene.current?.setRunning(running);
  }, [running]);

  useEffect(() => {
    const element = frame.current;
    if (failed || !element) return;
    /* Un contexto liberado no se puede reutilizar: cada montaje estrena lienzo. */
    const canvas = document.createElement("canvas");
    element.append(canvas);
    let active = true;
    let stopAligning = () => {};
    const fail = () => {
      if (!active) return;
      showPoster(element.parentElement);
      setStatus("failed");
    };

    loadSurface().then((loaded) => {
      if (!active) return;
      const current = new BrainScene({
        canvas,
        loaded,
        pointer: pointer.current,
        /* En pausa se dibuja la pose del póster: así se captura. */
        entrance: () => wantsToRun.current ? entranceOf(element.parentElement) : "still",
        onReady: () => setStatus("ready"),
        onFailure: fail,
      });
      scene.current = current;
      stopAligning = alignToPixelGrid(element, (side, density) => current.resize(side, density));
      current.setRunning(wantsToRun.current);
    }).catch(fail);

    return () => {
      active = false;
      stopAligning();
      scene.current?.dispose();
      scene.current = null;
      canvas.remove();
    };
  }, [failed, pointer]);

  if (failed) return null;
  return <div ref={frame} className={`${styles.layer} ${styles.canvas}`} data-ready={status === "ready" ? "" : undefined} />;
}
