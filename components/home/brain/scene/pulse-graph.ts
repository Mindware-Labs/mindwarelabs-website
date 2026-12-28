/* Red de la corteza. Un impulso nace en el punto visible más cercano a una
   posición de pantalla y avanza por el camino más corto: corre por las
   crestas y se frena al cruzar un surco. */

import type { Surface } from "./surface";

const LINK = 0.021;
const CELL_OFFSET = 48;

export type Graph = { start: Uint32Array; target: Uint32Array; cost: Float32Array };

export function connect({ count, position, normal }: Surface): Graph {
  const cellOf = (value: number) => Math.floor(value / LINK) + CELL_OFFSET;
  const keyOf = (x: number, y: number, z: number) => x + y * 128 + z * 16384;
  const grid = new Map<number, number[]>();
  for (let i = 0; i < count; i++) {
    const key = keyOf(cellOf(position[i * 4]), cellOf(position[i * 4 + 1]), cellOf(position[i * 4 + 2]));
    const bucket = grid.get(key);
    if (bucket) bucket.push(i);
    else grid.set(key, [i]);
  }
  const start = new Uint32Array(count + 1);
  const target: number[] = [];
  const cost: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = i * 4;
    const cx = cellOf(position[a]);
    const cy = cellOf(position[a + 1]);
    const cz = cellOf(position[a + 2]);
    for (let n = 0; n < 27; n++) {
      const bucket = grid.get(keyOf(cx - 1 + n % 3, cy - 1 + Math.floor(n / 3) % 3, cz - 1 + Math.floor(n / 9)));
      if (!bucket) continue;
      for (const j of bucket) {
        const b = j * 4;
        const distance = Math.hypot(position[b] - position[a], position[b + 1] - position[a + 1], position[b + 2] - position[a + 2]);
        if (j === i || distance > LINK) continue;
        const alignment = normal[a] * normal[b] + normal[a + 1] * normal[b + 1] + normal[a + 2] * normal[b + 2];
        if (alignment < -0.2) continue;
        const sulcus = 1 - position[b + 3];
        target.push(j);
        cost.push(distance * (0.7 + 2.1 * sulcus * sulcus));
      }
    }
    start[i + 1] = target.length;
  }
  return { start, target: Uint32Array.from(target), cost: Float32Array.from(cost) };
}

/* Punto de pantalla en coordenadas de recorte, de −1 a 1 con `y` hacia arriba,
   y la proyección completa del momento. `radius` limita la distancia. */
export type Target = { x: number; y: number; radius: number; matrix: ArrayLike<number> };

export function nearest({ count, position, normal }: Surface, { matrix: m, x, y, radius }: Target) {
  let best = Infinity;
  let sample = -1;
  for (let i = 0; i < count * 4; i += 4) {
    const px = position[i];
    const py = position[i + 1];
    const pz = position[i + 2];
    /* La cuarta fila da la profundidad hacia la cámara, y sus tres
       primeros términos, el eje de vista en el espacio del modelo. */
    if (normal[i] * m[3] + normal[i + 1] * m[7] + normal[i + 2] * m[11] > -0.1) continue;
    const w = px * m[3] + py * m[7] + pz * m[11] + m[15];
    const dx = (px * m[0] + py * m[4] + pz * m[8] + m[12]) / w - x;
    const dy = (px * m[1] + py * m[5] + pz * m[9] + m[13]) / w - y;
    const distanceSq = dx * dx + dy * dy;
    if (distanceSq > radius * radius) continue;
    const score = distanceSq * 6 + w * 0.5 + (1 - position[i + 3]) * 0.03;
    if (score < best) {
      best = score;
      sample = i / 4;
    }
  }
  return sample;
}

/* Instante de llegada a cada muestra desde `source`, por el camino más corto.
   Los 255 instantes caben en un byte. 255 se reserva para lo inactivo. */
const queue: number[][] = Array.from({ length: 255 }, () => []);
export function propagate(count: number, { start, target, cost }: Graph, source: number, reach: number) {
  const delay = new Uint8Array(count).fill(255);
  const exact = new Float32Array(count).fill(Infinity);
  exact[source] = 0;
  delay[source] = 0;
  queue[0].push(source);
  for (let t = 0; t < queue.length; t++) {
    const bucket = queue[t];
    for (const i of bucket) {
      if (delay[i] !== t) continue;
      for (let k = start[i]; k < start[i + 1]; k++) {
        const j = target[k];
        const next = exact[i] + cost[k] * 255 / reach;
        if (next >= 254.5 || next >= exact[j]) continue;
        exact[j] = next;
        delay[j] = Math.max(t, Math.round(next));
        queue[delay[j]].push(j);
      }
    }
    bucket.length = 0;
  }
  return delay;
}
