import type { Horn } from "./horn";
import { CROSS, type Pull, smooth } from "./pull";

/* La unión de una pregunta, con el origen en lo alto de la fibra: distancia
   hasta su punto, altura, radio del punto y dónde está el pie. */
export type Span = { run: number; top: number; dot: number; foot: number };

/* Una unión lista para dibujar. */
export type Frame = Span & {
  horn: Horn;
  pull: Pull;
  /* Cuánto se ve de la bocina. Señalada, la fibra solo se curva. */
  shown: number;
  /* Escala de la bocina a lo largo y a lo ancho: lo que cede poco también se
     estrecha, y se acorta si la pregunta termina cerca de la fibra. */
  long: number;
  girth: number;
  /* Altura del eje a esa distancia de la fibra. El hilo puede temblar. */
  axis: (away: number) => number;
};

/* Lo que se aparta la fibra a esa altura, tensada por todas las preguntas. */
export type Bend = (y: number) => number;

export function frameOf(span: Span, horn: Horn, pull: Pull): Frame {
  const { run, top } = span;
  const stretch = Math.max(0, pull.stretch);
  const shake = shakeAt(pull.beat) * pull.reach;
  return {
    ...span,
    horn,
    pull,
    shown: smooth((stretch - 0.19) * 2.2),
    long: stretch * Math.min(1, 0.9 * run / horn.length),
    girth: 0.55 + 0.45 * Math.min(1, stretch),
    axis: (away) => top + shake * Math.sin(Math.PI * Math.min(1, away / run)),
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

/* Lo que brilla el trazo a esa distancia de la fibra mientras cruza la señal.
   Al llegar a la fibra, la señal sigue por ella y aquí se apaga. */
export function glowAt({ run, pull: { spark, crossed, descended } }: Frame, away: number) {
  const left = spark * (1 - smooth(1.6 * descended));
  return left && left * trail(away - run * (1 - crossed), 26);
}

/* El hilo tiembla como una cuerda cuando la señal toca la fibra. */
function shakeAt(beat: number) {
  const time = beat - CROSS * 0.8;
  return time > 0 ? 1.7 * Math.sin(15 * Math.PI * time) * Math.exp(-time / 0.12) : 0;
}
