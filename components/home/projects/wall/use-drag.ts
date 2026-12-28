import { type PointerEvent, useRef } from "react";
import { closest } from "./turn";

type Drag = { id: number; x: number; y: number; time: number; width: number; moving: boolean };

type Options = {
  /* Cuánto se aparta el panel de su sitio, de −1 a 1. */
  follow: (offset: number) => void;
  /* Proyectos que avanza al soltar: −1, 0 o 1. */
  settle: (step: number) => void;
};

/* Arrastre del muro con ratón o dedo. Al soltar pasa al proyecto vecino si el
   gesto fue largo o rápido. */
export function useDrag({ follow, settle }: Options) {
  const drag = useRef<Drag | null>(null);
  /* Al soltar un arrastre, el navegador envía además una pulsación. */
  const dragged = useRef(false);

  const release = (event: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!start.moving) return;
    delete event.currentTarget.dataset.dragging;
    const moved = event.clientX - start.x;
    const speed = Math.abs(moved) / Math.max(event.timeStamp - start.time, 1);
    const turns = !cancelled && (Math.abs(moved) > start.width * 0.2 || (speed > 0.4 && Math.abs(moved) > 24));
    settle(turns ? -Math.sign(moved) : 0);
  };

  /* Dice si la pulsación cierra un arrastre y hay que descartarla. Las del
     teclado llegan con `detail` 0 y siempre cuentan. */
  const endsDrag = (detail: number) => {
    const ends = dragged.current && detail > 0;
    dragged.current = false;
    return ends;
  };

  return {
    endsDrag,
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        dragged.current = false;
        const panel = closest(event.target, "panel");
        if (!panel || !event.isPrimary || event.button !== 0) return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, width: panel.offsetWidth, moving: false };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        const moved = event.clientX - start.x;
        if (!start.moving) {
          /* Se soltó fuera de la ventana antes de empezar a arrastrar. */
          if (!event.buttons) { drag.current = null; return; }
          if (Math.abs(moved) < 8 || Math.abs(moved) < Math.abs(event.clientY - start.y)) return;
          start.moving = true;
          dragged.current = true;
          event.currentTarget.dataset.dragging = "";
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        follow(Math.max(-1, Math.min(1, moved / start.width)));
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => release(event, false),
      onPointerCancel: (event: PointerEvent<HTMLElement>) => release(event, true),
    },
  };
}
