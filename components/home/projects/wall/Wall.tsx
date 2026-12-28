"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { aim, closest, openerOf, shoot } from "./turn";
import { useDrag } from "./use-drag";
import { useKeys } from "./use-keys";
import { useScrollTurn } from "./use-scroll-turn";
import { useSupply } from "./use-supply";
import leave from "./leave.module.css";
import styles from "./wall.module.css";

/* También Atrás sin caché debe recuperar este panel desde el HTML. */
function remember(slug: string) {
  const url = new URL(location.href);
  url.searchParams.set("project", slug);
  history.replaceState(history.state, "", url);
}

/* Al volver de un artículo ningún botón queda señalado. El foco espera en el
   título, sin contorno: con Tab se sigue por «Ver detalles». */
const restFocus = (root: HTMLElement) => root.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });

/* El muro gira con el desplazamiento de la página. También responde a los
   puntos, el arrastre y el teclado. El contenido llega del servidor y no se
   vuelve a renderizar. */
export function Wall({ children, initial, returning }: { children: ReactNode; initial: number; returning: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const { position, goTo, hold } = useScrollTurn(track, initial, returning);

  /* Atrás puede recuperar la página tal como quedó, con el enlace enfocado. */
  useEffect(() => {
    const onPageShow = ({ persisted }: PageTransitionEvent) => {
      const root = track.current;
      if (persisted && root?.contains(document.activeElement)) restFocus(root);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  /* El proyecto se forma una sola vez, al llegar a la sección. */
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    if (returning) {
      restFocus(root);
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

  useSupply(track);
  useKeys(track, (step) => goTo(position.current + step));

  const { endsDrag, handlers } = useDrag({
    follow: (offset) => track.current?.style.setProperty("--at", (position.current - offset).toFixed(4)),
    settle: (step) => goTo(position.current + step),
  });

  return (
    <div
      ref={track}
      className={`${styles.track} ${leave.track}`}
      style={{ "--at": initial } as CSSProperties}
      data-track=""
      data-seen={returning ? "" : undefined}
      data-near={returning ? "" : undefined}
      {...handlers}
      onFocus={({ currentTarget, target, relatedTarget }) => {
        if (target.matches("a:focus-visible, button:focus-visible") && !currentTarget.contains(relatedTarget)) hold();
      }}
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
    >
      {children}
    </div>
  );
}
