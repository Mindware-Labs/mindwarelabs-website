"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef } from "react";
import { isDark, onThemeChange } from "@/lib/theme";
import { type BrainPointer, restingPointer } from "./scene/pointer";
import { useLiveScene } from "./use-live-scene";
import styles from "./brain.module.css";

/* Puntero y relevo del póster a la escena. El póster y la formación llegan
   ya resueltos del servidor. */
export function BrainStage({ formation, poster }: { formation: ReactNode; poster: ReactNode }) {
  const visualRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<BrainPointer>(restingPointer());
  const { live, Canvas, running } = useLiveScene(visualRef, stageRef);

  /* El póster del otro tema. La primera elección la hace un guion en el HTML. */
  useEffect(() => onThemeChange(() => {
    stageRef.current?.querySelectorAll<HTMLSourceElement>("source[data-dark]").forEach((source) => {
      source.media = isDark() ? source.dataset.dark! : "not all";
    });
  }), []);

  /* Posición sobre el lienzo, de −1 a 1 en cada eje. El lienzo sangra fuera
     del contenedor, así que se mide contra su propia capa. */
  const locate = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = (stageRef.current ?? event.currentTarget).getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      y: ((event.clientY - bounds.top) / bounds.height) * 2 - 1,
    };
  };

  return (
    <div
      ref={visualRef}
      className={styles.visual}
      aria-hidden="true"
      onPointerMove={(event) => {
        if (!live || event.pointerType === "touch") return;
        Object.assign(pointer.current, locate(event), { inside: true });
      }}
      onPointerDown={(event) => {
        if (!live || event.pointerType === "touch" || event.button !== 0) return;
        const { x, y } = locate(event);
        Object.assign(pointer.current, { tapX: x, tapY: y, taps: pointer.current.taps + 1 });
      }}
      onPointerLeave={() => {
        Object.assign(pointer.current, { x: 0, y: 0, inside: false });
      }}
    >
      {formation}
      <div ref={stageRef} data-matter="brain" className={styles.stage}>
        {poster}
        {Canvas && <Canvas pointer={pointer} running={running} />}
      </div>
    </div>
  );
}
