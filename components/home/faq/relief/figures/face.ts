import type { Ring } from "./outline";
import type { Step } from "./walk";

/* Dónde corta una fila horizontal los contornos. Entre un corte y el siguiente
   se está, por turnos, dentro y fuera. */
export function crossings(rings: readonly Ring[], y: number) {
  const cuts: number[] = [];
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i];
      const [bx, by] = ring[j];
      if (ay > y !== by > y) cuts.push((bx - ax) * (y - ay) / (by - ay) + ax);
    }
  }
  return cuts;
}

export const inside = (cuts: readonly number[], x: number) => {
  let odd = false;
  for (const cut of cuts) if (x < cut) odd = !odd;
  return odd;
};

/* El borde más próximo a un punto, si está a menos de `reach`. Los bordes se
   reparten en casillas de ese lado y solo se miran las vecinas. */
export class Rim {
  /* Distancia al último borde encontrado. */
  away = Infinity;
  private readonly reach: number;
  private readonly cells = new Map<number, Step[]>();

  constructor(edges: readonly Step[], reach: number) {
    this.reach = reach;
    for (const edge of edges) {
      const cell = this.cell(Math.floor(edge.x / reach), Math.floor(edge.y / reach));
      const kept = this.cells.get(cell);
      if (kept) kept.push(edge);
      else this.cells.set(cell, [edge]);
    }
  }

  near(x: number, y: number) {
    const column = Math.floor(x / this.reach);
    const row = Math.floor(y / this.reach);
    let found: Step | undefined;
    let least = this.reach * this.reach;
    for (let at = 0; at < 9; at++) {
      for (const edge of this.cells.get(this.cell(column - 1 + at % 3, row - 1 + Math.floor(at / 3))) ?? []) {
        const away = (edge.x - x) ** 2 + (edge.y - y) ** 2;
        if (away < least) { least = away; found = edge; }
      }
    }
    this.away = Math.sqrt(least);
    return found;
  }

  private cell(column: number, row: number) {
    return (column + 512) * 1024 + row + 512;
  }
}
