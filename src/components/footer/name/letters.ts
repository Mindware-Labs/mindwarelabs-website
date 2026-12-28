/* Las letras del logo, medidas sobre el archivo original. Son trazos de grosor
   constante: basta con sus ejes. El origen de cada palabra es su esquina
   superior izquierda y la unidad, un píxel del archivo. */
export type Line = readonly [kind: "line", x1: number, y1: number, x2: number, y2: number];
/* Centro, radio y de qué ángulo a cuál, en grados y en el sentido del reloj. */
export type Arc = readonly [kind: "arc", x: number, y: number, radius: number, from: number, to: number];
export type Stroke = Line | Arc;
export type Word = { width: number; strokes: readonly Stroke[] };

/* Medio grosor del trazo y alto de una palabra. */
export const PEN = 18.8;
export const TALL = 353;

/* Ejes comunes: altas, minúsculas, centro de los ojos, línea base y su radio. */
const HIGH = 18.8;
const TOP = 136.5;
const MIDDLE = 235.4;
const BASE = 334.2;
const BOWL = 98.9;

const line = (x1: number, y1: number, x2: number, y2: number): Line => ["line", x1, y1, x2, y2];
const arc = (x: number, y: number, radius: number, from: number, to: number): Arc => ["arc", x, y, radius, from, to];

/* Un arco sale de un palo y baja por el siguiente. */
const arch = (from: number, to: number) => {
  const radius = (to - from) / 2;
  return [arc(from + radius, TOP + radius, radius, 180, 360), line(to, TOP + radius, to, BASE)];
};
const bowl = (x: number) => arc(x, MIDDLE, BOWL, 0, 360);
const a = (x: number) => [bowl(x), line(x + BOWL, MIDDLE, x + BOWL, BASE)];
/* La curva de la s: dos medias vueltas de un cuarto de altura. */
const TURN = (BASE - TOP) / 4;

export const mindware: Word = {
  width: 2113,
  strokes: [
    line(18.8, TOP, 18.8, BASE), ...arch(18.8, 188.2), ...arch(188.2, 357.6),
    line(449.4, TOP, 449.4, BASE), arc(449.4, 44.8, 2.6, 0, 360),
    line(541, TOP, 541, BASE), ...arch(541, 738.8),
    bowl(917.6), line(1016.5, HIGH, 1016.5, BASE),
    line(1105.6, TOP, 1180.8, BASE), line(1180.8, BASE, 1246.6, 211.8),
    line(1246.6, 211.8, 1312.4, BASE), line(1312.4, BASE, 1387.6, TOP),
    ...a(1553),
    line(1741.2, TOP, 1741.2, BASE), arc(1840.1, MIDDLE, BOWL, 180, 270),
    arc(1995.3, MIDDLE, BOWL, 45, 360), line(1896.4, MIDDLE, 2094.2, MIDDLE),
  ],
};

export const labs: Word = {
  width: 842,
  strokes: [
    line(18.8, HIGH, 18.8, BASE),
    ...a(197.6),
    bowl(484.8), line(385.9, HIGH, 385.9, BASE),
    line(795.8, TOP, 722.3, TOP), arc(722.3, TOP + TURN, TURN, 90, 270), line(722.3, MIDDLE, 774.1, MIDDLE),
    arc(774.1, MIDDLE + TURN, TURN, 270, 450), line(774.1, BASE, 672.9, BASE),
  ],
};

export const pointAt = ([, x, y, radius]: Arc, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as const;
};

/* Los mismos ejes como trazado de SVG, para la versión plana. */
export function pathOf({ strokes }: Word) {
  const write = (values: readonly number[]) => values.map((value) => Number(value.toFixed(1))).join(" ");
  return strokes.map((stroke) => {
    if (stroke[0] === "line") return `M${write(stroke.slice(1, 3) as number[])}L${write(stroke.slice(3) as number[])}`;
    const [, , , radius, from, to] = stroke;
    /* Una vuelta entera necesita dos arcos. */
    const middle = (from + to) / 2;
    const swing = (end: number) => `A${write([radius, radius])} 0 0 1 ${write(pointAt(stroke, end))}`;
    return `M${write(pointAt(stroke, from))}${swing(middle)}${swing(to)}`;
  }).join("");
}
