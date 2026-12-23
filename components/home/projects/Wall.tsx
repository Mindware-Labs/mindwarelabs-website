"use client";

import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useRef } from "react";
import { nearestPosition, projectIndex } from "./rotation";
import styles from "./projects.module.css";

type Name = "panel" | "note" | "stop" | "open" | "turn";
type Drag = { id: number; x: number; y: number; time: number; width: number; moving: boolean };

const closest = (target: EventTarget, name: Name) => (target as Element).closest<HTMLElement>(`[data-${name}]`);

/* El trazo de una flecha o de un botón cruza una vez por pulsación. Aquí solo
   se cuentan: el recorrido es una transición CSS y dos seguidas lo alargan. */
function shoot(control: HTMLElement) {
  control.style.setProperty("--shots", String(Number(control.style.getPropertyValue("--shots")) + 1));
}

/* El desplazamiento de la página nunca mueve el muro: solo lo hace quien lo
   pide, con flechas, puntos, arrastre o teclado. El giro es una transición CSS
   hacia `--at`. El contenido llega del servidor y no se vuelve a renderizar. */
export function Wall({ children, initial, returning }: { children: ReactNode; initial: number; returning: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const current = useRef(initial);
  const position = useRef(initial);
  const drag = useRef<Drag | null>(null);
  /* Al soltar un arrastre, el navegador envía además una pulsación. */
  const dragged = useRef(false);
  const find = (name: Name, index: number) => track.current?.querySelector<HTMLElement>(`[data-${name}="${index}"]`) ?? null;
  const count = () => track.current?.querySelectorAll("[data-panel]").length ?? 1;

  /* El proyecto se forma una sola vez, al llegar a la sección. */
  useEffect(() => {
    const root = track.current;
    if (returning) {
      root?.querySelector<HTMLElement>("[data-active] [data-open]")?.focus({ preventScroll: true });
      return;
    }
    const wall = root?.querySelector("[data-wall]");
    if (!root || !wall) return;
    const arrival = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      arrival.disconnect();
      root.dataset.seen = "";
    }, { threshold: 0.35 });
    arrival.observe(wall);
    return () => arrival.disconnect();
  }, [returning]);

  /* La fibra encendida se adelanta hasta el punto señalado, por el mismo lado
     por el que girará el muro. Sin punto, vuelve al proyecto actual. */
  const aim = (stop: HTMLElement | null) => {
    const rail = track.current?.querySelector<HTMLElement>("[data-project-rail]");
    if (stop) rail?.style.setProperty("--aim", String(nearestPosition(Number(stop.dataset.stop), position.current, count())));
    else rail?.style.removeProperty("--aim");
  };

  const goTo = (target: number) => {
    const root = track.current;
    if (!root) return;
    const size = count();
    const index = projectIndex(target, size);
    const next = nearestPosition(index, position.current, size);
    root.style.setProperty("--at", String(next));
    aim(null);
    if (index === current.current) return;
    /* Reubicar solo los planos lejanos. En un salto de dos paradas hay
       que conservar ambos vecinos durante todo el recorrido. */
    const direction = Math.sign(next - position.current);
    const center = position.current + direction;
    position.current = next;
    current.current = index;
    root.dataset.seen = "";
    root.dataset.touched = "";
    for (const item of root.querySelectorAll<HTMLElement>("[data-panel], [data-note], [data-stop]")) {
      const active = Number(item.dataset.panel ?? item.dataset.note ?? item.dataset.stop) === index;
      if (item.dataset.panel !== undefined) {
        const slot = nearestPosition(Number(item.dataset.panel), center, size);
        item.style.setProperty("--slot", String(slot));
        if (active) delete item.dataset.side;
        else item.dataset.side = slot < next ? "left" : "right";
        if (active) item.toggleAttribute("data-reverse", direction < 0);
      }
      item.toggleAttribute("data-active", active);
      if (item.dataset.stop) item.setAttribute("aria-pressed", String(active));
    }
    const status = root.querySelector("[data-status]");
    if (status) status.textContent = find("stop", index)?.getAttribute("aria-label") ?? "";
  };

  /* Suelta el muro en el proyecto vecino si el gesto fue largo o rápido. */
  const release = (event: PointerEvent, cancelled: boolean) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!start.moving) return;
    delete track.current?.dataset.dragging;
    const moved = event.clientX - start.x;
    const speed = Math.abs(moved) / Math.max(event.timeStamp - start.time, 1);
    const turns = !cancelled && (Math.abs(moved) > start.width * 0.2 || (speed > 0.4 && Math.abs(moved) > 24));
    goTo(current.current - (turns ? Math.sign(moved) : 0));
  };

  return (
    <div
      ref={track}
      className={styles.track}
      style={{ "--at": initial } as CSSProperties}
      data-seen={returning ? "" : undefined}
      onPointerOver={({ target }) => aim(closest(target, "stop"))}
      onPointerLeave={() => aim(null)}
      onPointerDown={(event) => {
        dragged.current = false;
        const panel = closest(event.target, "panel");
        if (!panel || !event.isPrimary || event.button !== 0) return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, width: panel.offsetWidth, moving: false };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        const root = track.current;
        if (!start || !root || start.id !== event.pointerId) return;
        const moved = event.clientX - start.x;
        if (!start.moving) {
          /* Se soltó fuera de la ventana antes de empezar a arrastrar. */
          if (!event.buttons) { drag.current = null; return; }
          if (Math.abs(moved) < 8 || Math.abs(moved) < Math.abs(event.clientY - start.y)) return;
          start.moving = true;
          dragged.current = true;
          root.dataset.dragging = "";
          root.setPointerCapture(event.pointerId);
        }
        const offset = Math.max(-1, Math.min(1, moved / start.width));
        root.style.setProperty("--at", (position.current - offset).toFixed(4));
      }}
      onPointerUp={(event) => release(event, false)}
      onPointerCancel={(event) => release(event, true)}
      onClick={({ target, detail, ctrlKey, metaKey, altKey, shiftKey }) => {
        if (dragged.current) {
          dragged.current = false;
          if (detail > 0) return;
        }
        const control = (target as Element).closest<HTMLElement>("[data-turn], [data-note] a");
        if (control) shoot(control);
        const opener = closest(target, "open");
        if (opener) {
          if (ctrlKey || metaKey || altKey || shiftKey) return;
          /* También Atrás sin caché debe recuperar este panel desde el HTML. */
          const url = new URL(location.href);
          url.searchParams.set("project", opener.dataset.slug!);
          history.replaceState(history.state, "", url);
          return;
        }
        const arrow = closest(target, "turn");
        if (arrow) return goTo(current.current + Number(arrow.dataset.turn));
        const stop = closest(target, "stop");
        if (stop) return goTo(Number(stop.dataset.stop));
        const panel = closest(target, "panel");
        if (!panel) return;
        /* Delante, abre los detalles. A un lado, pasa delante. */
        const index = Number(panel.dataset.panel);
        if (index === current.current) find("open", index)?.click();
        else goTo(index);
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!offset) return;
        event.preventDefault();
        const arrow = find("turn", offset);
        if (arrow && !event.repeat) shoot(arrow);
        goTo(current.current + offset);
        /* El foco acompaña: el texto del proyecto anterior ya no está. */
        const from = closest(event.target, "stop") ? "stop" : closest(event.target, "note") ? "open" : null;
        if (from) find(from, current.current)?.focus({ preventScroll: true });
      }}
    >
      {children}
    </div>
  );
}
