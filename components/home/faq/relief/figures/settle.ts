import type { Step } from "./walk";

/* Vueltas que dan los granos hasta acomodarse. */
const ROUNDS = 9;

/* Los granos de `loose` se empujan entre sí y contra los que no se mueven
   hasta quedar a la misma distancia: las filas siguen el contorno en lugar de
   morir contra él. Se cambian en su sitio, como parejas de números. */
export function settle(loose: number[], fixed: readonly number[], edges: readonly Step[], gap: number) {
  const reach = gap * 1.22;
  const all = Float32Array.from([...loose, ...fixed, ...edges.flatMap(({ x, y }) => [x, y])]);
  const total = all.length / 2;
  const free = loose.length / 2;
  let [left, low, right, high] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < total; i++) {
    left = Math.min(left, all[i * 2]);
    right = Math.max(right, all[i * 2]);
    low = Math.min(low, all[i * 2 + 1]);
    high = Math.max(high, all[i * 2 + 1]);
  }
  const columns = Math.floor((right - left) / reach) + 3;
  const rows = Math.floor((high - low) / reach) + 3;
  const cellOf = (i: number) =>
    (Math.floor((all[i * 2 + 1] - low) / reach) + 1) * columns + Math.floor((all[i * 2] - left) / reach) + 1;
  /* Listas enlazadas por casilla: el primero de cada una y el siguiente. */
  const heads = new Int32Array(columns * rows);
  const nexts = new Int32Array(total);

  for (let round = 0; round < ROUNDS; round++) {
    heads.fill(-1);
    for (let i = 0; i < total; i++) {
      const cell = cellOf(i);
      nexts[i] = heads[cell];
      heads[cell] = i;
    }
    for (let i = 0; i < free; i++) {
      const [x, y] = [all[i * 2], all[i * 2 + 1]];
      const cell = cellOf(i);
      let [pushX, pushY] = [0, 0];
      for (let row = -columns; row <= columns; row += columns) {
        for (let near = cell + row - 1; near <= cell + row + 1; near++) {
          for (let other = heads[near]; other >= 0; other = nexts[other]) {
            const dx = x - all[other * 2];
            const dy = y - all[other * 2 + 1];
            const away = Math.sqrt(dx * dx + dy * dy);
            if (away >= reach || away < 1e-6) continue;
            const push = (1 - away / reach) / away;
            pushX += dx * push;
            pushY += dy * push;
          }
        }
      }
      /* Nadie salta más de un cuarto de separación, ni sale de la rejilla. */
      const limit = (value: number) => Math.min(0.25, Math.max(-0.25, value * 0.45)) * gap;
      all[i * 2] = Math.min(right, Math.max(left, x + limit(pushX)));
      all[i * 2 + 1] = Math.min(high, Math.max(low, y + limit(pushY)));
    }
  }
  for (let i = 0; i < loose.length; i++) loose[i] = all[i];
}
