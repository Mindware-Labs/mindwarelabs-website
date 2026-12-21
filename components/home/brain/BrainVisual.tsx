"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, type PointerEvent, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import brainPoster from "@/public/media/hero/brain-poster.webp";
import type { BrainPointer } from "./BrainCanvas";
import styles from "./brain.module.css";

const BrainCanvas = dynamic(() => import("./BrainCanvas"), { ssr: false });
const LIVE_MEDIA = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function watchLiveMedia(update: () => void) {
  const query = window.matchMedia(LIVE_MEDIA);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function BrainVisual() {
  const visualRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<BrainPointer>({ x: 0, y: 0, inside: false, taps: 0, tapX: 0, tapY: 0 });
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const live = useSyncExternalStore(
    watchLiveMedia,
    () => window.matchMedia(LIVE_MEDIA).matches,
    () => false,
  );

  useEffect(() => {
    if (!live) return;
    const element = visualRef.current;
    if (!element) return;
    const syncVisibility = () => setForeground(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });

    syncVisibility();
    observer.observe(element);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, [live]);

  useEffect(() => {
    if (!live || !visible || !foreground || webgl !== null) return;
    /* Crear el contexto y compilar la escena puede ocupar los primeros
       fotogramas. El póster ya está en su pose final al hacer el relevo.
       Si la página se hidrató tarde, no se añade ninguna espera. */
    let cancelled = false;
    const opening = stageRef.current?.getAnimations?.() ?? [];
    Promise.allSettled(opening.map((animation) => animation.finished)).then(() => {
      if (cancelled) return;
      const context = document.createElement("canvas").getContext("webgl2");
      setWebgl(context !== null);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    return () => { cancelled = true; };
  }, [foreground, live, visible, webgl]);

  /* Posición sobre el lienzo, de −1 a 1 en cada eje. El lienzo sangra fuera
     del contenedor, así que se mide contra su propia capa. */
  const locate = (event: PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current ?? event.currentTarget;
    const bounds = stage.getBoundingClientRect();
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
        const { x, y } = locate(event);
        pointer.current.x = x;
        pointer.current.y = y;
        pointer.current.inside = true;
      }}
      onPointerDown={(event) => {
        if (!live || event.pointerType === "touch" || event.button !== 0) return;
        const { x, y } = locate(event);
        pointer.current.tapX = x;
        pointer.current.tapY = y;
        pointer.current.taps += 1;
      }}
      onPointerLeave={() => {
        pointer.current.x = 0;
        pointer.current.y = 0;
        pointer.current.inside = false;
      }}
    >
      {/* Cuatro cortes por profundidad del modelo, de atrás hacia delante.
          Su entrada es independiente de la descarga del lienzo interactivo. */}
      <div className={styles.formation}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div ref={stageRef} className={styles.stage}>
        <div className={`${styles.layer} ${styles.posterLayer}`}>
          {/* En móvil basta la versión de 800 px. El WebP original queda como
              reserva sin AVIF y no se recomprime: diluiría las partículas
              más pequeñas. */}
          <picture>
            <source type="image/avif" media="(width < 35rem), (height <= 34rem) and (pointer: coarse)" srcSet="/media/hero/brain-poster-800.avif" />
            <source type="image/avif" srcSet="/media/hero/brain-poster-1280.avif" />
            <Image
              src={brainPoster}
              alt=""
              fill
              unoptimized
              loading="eager"
              fetchPriority="high"
              className={styles.poster}
            />
          </picture>
        </div>
        {live && webgl && (
          <CanvasBoundary>
            <BrainCanvas pointer={pointer} running={visible && foreground} />
          </CanvasBoundary>
        )}
      </div>
    </div>
  );
}
