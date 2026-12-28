import { closest } from "./turn";

type Drag = { id: number; x: number; y: number; time: number; width: number; moving: boolean };

type Options = {
  /* Cuánto se aparta el panel de su sitio, de −1 a 1. */
  follow: (offset: number) => void;
  /* Proyectos que avanza al soltar: −1, 0 o 1. */
  settle: (step: number) => void;
};

/* Arrastre del muro con ratón o dedo. Al soltar pasa al proyecto vecino si el
   gesto fue largo o rápido. En la lista del teléfono no hay nada que arrastrar. */
export function mountDrag(root: HTMLElement, { follow, settle }: Options, list: MediaQueryList) {
  let drag: Drag | null = null;
  /* Al soltar un arrastre, el navegador envía además una pulsación. */
  let dragged = false;

  const release = (event: PointerEvent, cancelled: boolean) => {
    const start = drag;
    if (!start || start.id !== event.pointerId) return;
    drag = null;
    if (!start.moving) return;
    delete root.dataset.dragging;
    const moved = event.clientX - start.x;
    const speed = Math.abs(moved) / Math.max(event.timeStamp - start.time, 1);
    const turns = !cancelled && (Math.abs(moved) > start.width * 0.2 || (speed > 0.4 && Math.abs(moved) > 24));
    settle(turns ? -Math.sign(moved) : 0);
  };

  /* Dice si la pulsación cierra un arrastre y hay que descartarla. Las del
     teclado llegan con `detail` 0 y siempre cuentan. */
  const endsDrag = (detail: number) => {
    const ends = dragged && detail > 0;
    dragged = false;
    return ends;
  };

  root.addEventListener("pointerdown", (event) => {
    dragged = false;
    const panel = closest(event.target!, "panel");
    if (!panel || list.matches || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, width: panel.offsetWidth, moving: false };
  });
  root.addEventListener("pointermove", (event) => {
    const start = drag;
    if (!start || start.id !== event.pointerId) return;
    const moved = event.clientX - start.x;
    if (!start.moving) {
      /* Se soltó fuera de la ventana antes de empezar a arrastrar. */
      if (!event.buttons) { drag = null; return; }
      if (Math.abs(moved) < 8 || Math.abs(moved) < Math.abs(event.clientY - start.y)) return;
      start.moving = true;
      dragged = true;
      root.dataset.dragging = "";
      root.setPointerCapture(event.pointerId);
    }
    follow(Math.max(-1, Math.min(1, moved / start.width)));
  });
  root.addEventListener("pointerup", (event) => release(event, false));
  root.addEventListener("pointercancel", (event) => release(event, true));
  return endsDrag;
}
