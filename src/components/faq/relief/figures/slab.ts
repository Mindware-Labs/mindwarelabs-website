import { type Cloud, Dust } from "./cloud";
import { Rim } from "./face";
import { fill, ROW } from "./fill";
import type { Ring } from "./outline";
import { walk } from "./walk";

/* Un contorno lleva los granos casi en contacto y algo menores: se lee como un
   trazo continuo. `EDGE` es su tinta. */
const TIGHT = 0.7;
const FINE = 0.76;
const EDGE = 0.84;

export type Finish = {
  /* Tinta de la cara y de los cantos. */
  ink?: number;
  /* Líneas grabadas en la cara. */
  etched?: readonly Ring[];
  /* La cara, sin trama. Si no se dice, solo la de un marco estrecho. */
  satin?: boolean;
};

/* Una pieza plana con canto y bisel. La cara queda en z = 0. */
export function slab(gap: number, rings: readonly Ring[], depth: number, bevel: number, { ink = 0, etched = [] }: Finish = {}): Cloud {
  const dust = new Dust();
  const drop = Math.min(bevel * 0.6, depth * 0.7);
  const edges = rings.flatMap((ring) => walk(ring, gap * TIGHT, true));
  const lines = etched.flatMap((ring) => walk(ring, gap * TIGHT, true));
  for (const { x, y, nx, ny } of edges) dust.add(x, y, -drop, nx, ny, 1.1, EDGE, FINE);
  for (const { x, y } of lines) dust.add(x, y, 0, 0, 0, 1, 0.5, FINE);

  /* El canto: filas alternas hasta el contorno de atrás. */
  const rows = Math.max(1, Math.round((depth - drop) / (gap * ROW)));
  for (let row = 1; row <= rows; row++) {
    const back = row === rows;
    for (const ring of rings) {
      for (const { x, y, nx, ny } of walk(ring, gap * (back ? TIGHT : 1), true, back || row % 2 === 0 ? 0 : 0.5)) {
        dust.add(x, y, -drop - (depth - drop) * row / rows, nx, ny, 0, back ? EDGE : ink, back ? FINE : 1);
      }
    }
  }

  const rim = new Rim(edges, Math.max(bevel, gap));
  for (const spots of fill(gap, rings, edges, lines, bevel)) {
    for (let i = 0; i < spots.length; i += 2) {
      const [x, y] = [spots[i], spots[i + 1]];
      const edge = bevel ? rim.near(x, y) : undefined;
      const near = edge ? Math.max(0, 1 - rim.away / bevel) : 0;
      const slope = 2 * drop * near / (bevel || 1);
      dust.add(x, y, -drop * near * near, (edge?.nx ?? 0) * slope, (edge?.ny ?? 0) * slope, 1, ink);
    }
  }
  return dust.cloud;
}
