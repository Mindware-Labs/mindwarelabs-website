"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { aim, closest, openerOf, shoot, turnTo } from "./turn";
import { useDrag } from "./use-drag";
import styles from "./wall.module.css";

/* También Atrás sin caché debe recuperar este panel desde el HTML. */
function remember(slug: string) {
  const url = new URL(location.href);
  url.searchParams.set("project", slug);
  history.replaceState(history.state, "", url);
}

/* El desplazamiento de la página nunca mueve el muro: solo lo hace quien lo
   pide, con flechas, puntos, arrastre o teclado. El contenido llega del
   servidor y no se vuelve a renderizar. */
export function Wall({ children, initial, returning }: { children: ReactNode; initial: number; returning: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  /* Crece con cada vuelta. `rotation.ts` traduce la posición a un proyecto. */
  const position = useRef(initial);

  /* El proyecto se forma una sola vez, al llegar a la sección. */
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    if (returning) {
      openerOf(root)?.focus({ preventScroll: true });
      return;
    }
    const wall = root.querySelector("[data-wall]");
    if (!wall) return;
    const arrival = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      arrival.disconnect();
      root.dataset.seen = "";
    }, { threshold: 0.35 });
    arrival.observe(wall);
    return () => arrival.disconnect();
  }, [returning]);

  const goTo = (target: number) => {
    if (track.current) position.current = turnTo(track.current, position.current, target);
  };

  const { endsDrag, handlers } = useDrag({
    follow: (offset) => track.current?.style.setProperty("--at", (position.current - offset).toFixed(4)),
    settle: (step) => goTo(position.current + step),
  });

  return (
    <div
      ref={track}
      className={styles.track}
      style={{ "--at": initial } as CSSProperties}
      data-track=""
      data-seen={returning ? "" : undefined}
      {...handlers}
      onPointerOver={({ currentTarget, target }) => aim(currentTarget, position.current, closest(target, "stop"))}
      onPointerLeave={({ currentTarget }) => aim(currentTarget, position.current, null)}
      onClick={({ currentTarget, target, nativeEvent, detail, ctrlKey, metaKey, altKey, shiftKey }) => {
        if (endsDrag(detail)) return;
        const control = (target as Element).closest<HTMLElement>("[data-turn], [data-note] a");
        if (control) shoot(control);

        const opener = closest(target, "open");
        if (opener) {
          if (!(ctrlKey || metaKey || altKey || shiftKey)) remember(opener.dataset.slug!);
          return;
        }
        const arrow = closest(target, "turn");
        if (arrow) return goTo(position.current + Number(arrow.dataset.turn));
        const stop = closest(target, "stop");
        if (stop) return goTo(Number(stop.dataset.stop));
        const panel = closest(target, "panel");
        if (!panel) return;
        /* A un lado, pasa delante. Delante, abre los detalles con la misma
           pulsación: con Ctrl o ⌘ también se abre otra pestaña. */
        if (panel.dataset.active === undefined) goTo(Number(panel.dataset.panel));
        else openerOf(currentTarget)?.dispatchEvent(new MouseEvent("click", nativeEvent));
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const root = event.currentTarget;
        const arrow = root.querySelector<HTMLElement>(`[data-turn="${step}"]`);
        if (arrow && !event.repeat) shoot(arrow);
        goTo(position.current + step);
        /* El foco acompaña: el texto del proyecto anterior ya no está. */
        if (closest(event.target, "stop")) root.querySelector<HTMLElement>("[data-stop][data-active]")?.focus({ preventScroll: true });
        else if (closest(event.target, "note")) openerOf(root)?.focus({ preventScroll: true });
      }}
    >
      {children}
    </div>
  );
}
