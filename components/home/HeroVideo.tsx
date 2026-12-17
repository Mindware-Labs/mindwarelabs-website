"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* Una fuente por tramo de ancho, de la más ancha a la más estrecha; la última
   no lleva `media`. El video y el póster de cada una son el mismo encuadre, y
   el póster es su último fotograma. */
export type VideoSource = {
  media?: string;
  mp4: string;
  poster: string;
  width: number;
  height: number;
};

export type VideoLabels = {
  /* Descripción de la animación para lectores de pantalla. */
  video: string;
  pause: string;
  play: string;
  replay: string;
};

/* idle: aún sin hidratar o cargando. poster: movimiento reducido o el
   navegador no dejó reproducir; se ve el último fotograma y el botón ofrece
   reproducir. */
type State = "idle" | "playing" | "paused" | "ended" | "poster";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
/* En el servidor no se sabe: el CSS ya muestra el póster con movimiento
   reducido antes de hidratar. */
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

/* Video de una sola pasada que reposa en su último fotograma. `sources` debe
   ser estable (una constante de módulo): elegir la fuente depende de él. */
export function HeroVideo({
  sources,
  labels,
  className,
}: {
  sources: readonly VideoSource[];
  labels: VideoLabels;
  /* Proporción por tramo, igual a la de cada fuente, para que no haya saltos. */
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState<State>("idle");
  /* El video cargado es de otro encuadre que el del ancho actual (se giró una
     tableta tras terminar): se tapa con el póster, que cambia solo. */
  const [stale, setStale] = useState(false);
  const reduced = useReducedMotion();
  /* Con movimiento reducido no hay reproducción automática: se queda en el
     póster hasta que la persona pulse reproducir. */
  const state: State = reduced && played === "idle" ? "poster" : played;
  const userPaused = useRef(false);
  const autoPaused = useRef(false);

  /* La fuente que toca al ancho actual. */
  const current = useCallback(
    () =>
      sources.find((s) => !s.media || window.matchMedia(s.media).matches) ??
      sources[sources.length - 1],
    [sources],
  );

  const start = useCallback(
    (fromStart: boolean) => {
      const v = video.current;
      if (!v) return;
      const { mp4 } = current();
      if (!v.src.endsWith(mp4)) v.src = mp4;
      if (fromStart) v.currentTime = 0;
      userPaused.current = false;
      /* Si el navegador no deja reproducir, queda el póster. Una pausa de la
         persona antes de arrancar también rechaza la promesa: eso no cuenta. */
      v.play().catch(() => {
        if (!userPaused.current) setPlayed("poster");
      });
    },
    [current],
  );

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const isStale = () => Boolean(v.currentSrc) && !v.currentSrc.endsWith(current().mp4);
    const onPlaying = () => {
      setPlayed("playing");
      setStale(false);
    };
    const onEnded = () => {
      setPlayed("ended");
      setStale(isStale());
    };
    /* Mientras se reproduce no se corta: se comprueba al terminar. */
    const onMedia = () => {
      if (v.ended) setStale(isStale());
    };
    const queries = sources.flatMap((s) => (s.media ? [window.matchMedia(s.media)] : []));
    queries.forEach((q) => q.addEventListener("change", onMedia));
    v.addEventListener("playing", onPlaying);
    v.addEventListener("ended", onEnded);

    /* Se lee aquí y no del hook: al hidratar, el hook aún da el valor del
       servidor y el video arrancaría aunque se pida menos movimiento. */
    if (!window.matchMedia(REDUCE).matches) start(true);

    /* Fuera de pantalla no gasta batería; vuelve donde estaba al regresar. */
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !v.paused && !v.ended) {
          autoPaused.current = true;
          v.pause();
        } else if (entry.isIntersecting && autoPaused.current && !userPaused.current) {
          autoPaused.current = false;
          v.play().catch(() => {});
        }
      },
      { threshold: 0.15 },
    );
    if (frame.current) io.observe(frame.current);

    return () => {
      io.disconnect();
      queries.forEach((q) => q.removeEventListener("change", onMedia));
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("ended", onEnded);
      v.pause();
    };
  }, [sources, current, start]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (state === "playing" || state === "idle") {
      userPaused.current = true;
      autoPaused.current = false;
      v.pause();
      setPlayed("paused");
    } else {
      start(state !== "paused");
    }
  };

  const action =
    state === "playing" || state === "idle" ? "pause" : state === "ended" ? "replay" : "play";
  const Icon = action === "pause" ? Pause : action === "replay" ? RotateCcw : Play;
  const label = labels[action];
  const fallback = sources[sources.length - 1];

  return (
    <div className={cn("relative", className)}>
      <div
        ref={frame}
        role="img"
        aria-label={labels.video}
        data-state={state}
        data-stale={stale || undefined}
        className={cn(styles.frame, "absolute inset-0 overflow-hidden")}
      >
        <picture>
          {sources.map((s) =>
            s.media ? (
              <source
                key={s.poster}
                media={s.media}
                srcSet={s.poster}
                type="image/webp"
                width={s.width}
                height={s.height}
              />
            ) : null,
          )}
          <img
            src={fallback.poster}
            alt=""
            width={fallback.width}
            height={fallback.height}
            fetchPriority="high"
            className={cn(styles.poster, "absolute inset-0 size-full object-contain")}
          />
        </picture>
        <video
          ref={video}
          className={cn(styles.video, "absolute inset-0 size-full object-contain")}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
        />
        {/* Sin JavaScript no hay video: se queda el último fotograma. */}
        <noscript>
          <style>{`.${styles.poster}{opacity:1}.${styles.video}{display:none}`}</style>
        </noscript>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={label}
        onClick={toggle}
        className={cn(styles.toggle, "absolute bottom-0 bg-background")}
      >
        <Icon aria-hidden="true" />
      </Button>
    </div>
  );
}
