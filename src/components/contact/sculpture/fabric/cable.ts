import { FIBERS } from "./arm";
import type { Station } from "./fiber";

/* La marca de verificación: los dos haces, empalmados en un solo cable. El
   vértice es el punto donde se tocaron. */

export type Side = -1 | 1;

/* Largo e inclinación de cada trazo, en unidades y grados. */
const STROKES: Record<Side, readonly [long: number, tilt: number]> = { [-1]: [112, 134], 1: [246, 50] };
/* Redondeo del vértice, grosor del cable y de sus cabos, y giro por unidad. */
const ROUND = 30;
const CABLE = 12.6;
const STRAND = 4.9;
const TWIST = 2 * Math.PI / 190;

const armOf = (side: Side) => {
  const [long, tilt] = STROKES[side];
  return { ux: Math.cos(tilt * Math.PI / 180), uy: Math.sin(tilt * Math.PI / 180), long };
};
const arms = { [-1]: armOf(-1), [1]: armOf(1) } as Record<Side, ReturnType<typeof armOf>>;
/* El vértice, colocado para que la marca quede centrada en el origen. Vista de
   lado, como la enseña la escena, la cámara la corre un poco: se compensa. */
const CORNER = [
  -5.6 - (arms[-1].ux * arms[-1].long + arms[1].ux * arms[1].long) / 2,
  4 - (arms[1].uy * arms[1].long + (arms[-1].uy + arms[1].uy) * ROUND / 4) / 2,
] as const;

/* El eje del cable a esa distancia del vértice: media curva y un tramo recto. */
function spine(side: Side, at: number) {
  const own = arms[side];
  const other = arms[side === 1 ? -1 : 1];
  /* La curva es una parábola tangente a los dos trazos. */
  const u = Math.min(1, at / ROUND) / 2 + 0.5;
  const away = Math.max(0, at - ROUND);
  const [into, out] = [(1 - u) ** 2 * ROUND, u * u * ROUND + away];
  const x = CORNER[0] + other.ux * into + own.ux * out;
  const y = CORNER[1] + other.uy * into + own.uy * out;
  const [tx, ty] = [own.ux * u - other.ux * (1 - u), own.uy * u - other.uy * (1 - u)];
  const long = Math.hypot(tx, ty);
  return { x, y, nx: -ty / long * side, ny: tx / long * side };
}

export const cableLength = (side: Side) => arms[side].long;

/* La misma fibra que en el brazo, ahora trenzada. */
export function strandOf(side: Side, fiber: number): (at: number) => Station {
  const end = arms[side].long;
  return (at) => {
    const { x, y, nx, ny } = spine(side, at);
    const angle = 2 * Math.PI * fiber / FIBERS + TWIST * side * at;
    /* El cable se afina hacia los extremos, que se cierran en media esfera. */
    const slim = 1 - 0.26 * (at / STROKES[1][0]) ** 1.4;
    const close = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - (end - at) / (CABLE * 1.35)) ** 2));
    const wide = CABLE * slim * close;
    return {
      x: x + nx * Math.cos(angle) * wide,
      y: y + ny * Math.cos(angle) * wide,
      z: Math.sin(angle) * wide,
      radius: STRAND * slim * (0.3 + 0.7 * close) * Math.min(1, close * 3),
    };
  };
}
