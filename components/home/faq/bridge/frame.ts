import type { Horn } from "./horn";
import { CROSS, type Pull } from "./pull";

/* La unión de una pregunta, con el origen en lo alto de la fibra: distancia
   hasta su punto, altura, dónde está el pie y lo que se ha acercado el texto. */
export type Span = { run: number; top: number; foot: number; shift: number };

/* Una unión lista para dibujar. */
export type Frame = Span & {
  horn: Horn;
  pull: Pull;
  /* Cuánto se acorta la bocina si la pregunta termina cerca de la fibra. */
  fit: number;
  /* Altura del eje a esa distancia de la fibra. El hilo puede temblar. */
  axis: (away: number) => number;
};

/* Lo que se aparta la fibra a esa altura, tensada por todas las preguntas. */
export type Bend = (y: number) => number;

export function frameOf(span: Span, horn: Horn, pull: Pull): Frame {
  const { top, shift } = span;
  const run = span.run - shift;
  const shake = shakeAt(pull.beat) * pull.reach;
  return {
    ...span,
    run,
    horn,
    pull,
    fit: Math.min(1, 0.9 * run / horn.length),
    axis: (away) => top + shake * Math.sin(Math.PI * Math.min(1, Math.abs(away) / run)),
  };
}

/* Cede mucho al principio y se resiste al final. */
export function bendOf(frames: readonly Frame[]): Bend {
  return (y) => frames.reduce((sum, { top, horn: { radius }, pull: { stretch } }) => {
    const away = (y - top) / (1.25 * radius);
    return sum + 0.165 * radius * stretch / (Math.abs(stretch) + 0.1) * Math.exp(-away * away);
  }, 0);
}

/* La señal: precisa por delante y con una estela que se deshace por detrás. */
export const trail = (behind: number, length: number) =>
  behind < 0 ? Math.exp(-((behind / 6) ** 2)) : Math.exp(-behind / length);

/* El hilo tiembla como una cuerda cuando la señal toca la fibra. */
function shakeAt(beat: number) {
  const time = beat - CROSS * 0.8;
  return time > 0 ? 1.7 * Math.sin(15 * Math.PI * time) * Math.exp(-time / 0.12) : 0;
}
