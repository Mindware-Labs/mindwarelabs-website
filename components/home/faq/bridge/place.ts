import { physical, sample } from "../relief/canvas";

/* Aire alrededor de la fibra para lo que sobresale de ella. */
const MARGIN = 24;

/* El centro del píxel de la pantalla en el que cae esa medida. */
export const middleOf = (value: number) => (Math.floor(value * window.devicePixelRatio) + 0.5) / window.devicePixelRatio;

/* La distancia, en píxeles enteros de la pantalla. */
export const wholeOf = (value: number) => Math.round(value * window.devicePixelRatio) / window.devicePixelRatio;

/* Tiende el lienzo desde la fibra hasta la pregunta más lejana, que está a
   `run`. Cae en la rejilla de píxeles, así que el navegador no lo remuestrea.
   Devuelve el origen del dibujo, que es el centro de la fibra en su extremo de
   arriba: dentro del lienzo, a qué altura de la ventana y cuánto se ha corrido a
   la derecha para caer en el centro de un píxel. */
export function placeAlong(canvas: HTMLCanvasElement, fiber: DOMRect, frame: DOMRect, run: number) {
  const { devicePixelRatio: density, scrollX, scrollY } = window;
  const snap = (value: number, scroll: number) => wholeOf(value + scroll) - scroll;
  const center = (fiber.left + fiber.right) / 2 + scrollX;
  const width = Math.ceil(run) + 2 * MARGIN;
  const height = Math.ceil(fiber.height) + 2 * MARGIN;
  const left = snap(fiber.right + MARGIN - width, scrollX);
  const above = snap(fiber.top - MARGIN, scrollY);
  const top = snap(fiber.top, scrollY);

  sample(canvas, { width, height, density }, false);
  Object.assign(canvas.style, {
    left: `${left - frame.left}px`,
    top: `${above - frame.top}px`,
    width: `${physical(width) / density}px`,
    height: `${physical(height) / density}px`,
  });
  return { x: middleOf(center) - scrollX - left, y: top - above, top, aside: middleOf(center) - center };
}
