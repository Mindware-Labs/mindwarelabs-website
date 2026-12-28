import { sample } from "./canvas";
import type { Painter } from "./painter";
import type { Figure } from "./shapes";
import type { Studio } from "./studio";
import { Surface } from "./surface";

/* A medio formarse una figura usa todos los programas: los granos, la superficie,
   las aristas y la hoja. */
const HALFWAY = 0.6;

/* Dibuja una vez la figura que viene en el lienzo aún oculto. La gráfica termina de
   preparar sus programas y recibe los cuerpos antes de que haya nada que ver. */
export function warm(painter: Painter, canvas: HTMLCanvasElement, studio: Studio, { view, grid }: Surface, figure: Figure, room: number, wide: boolean) {
  const ghost = new Surface(view, studio, grid);
  ghost.settle(figure, room);
  ghost.illustration.phase = HALFWAY;
  ghost.step(0);
  sample(canvas, view, 1);
  painter.draw(ghost, wide);
}
