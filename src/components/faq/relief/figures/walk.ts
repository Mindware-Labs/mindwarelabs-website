import type { Point } from "./outline";

export type Step = { x: number; y: number; nx: number; ny: number };

/* Un cambio de dirección mayor es una esquina. Menor, parte de una curva. */
const SMOOTH = 0.9;

type Side = { ax: number; ay: number; bx: number; by: number; long: number; nx: number; ny: number };

const sidesOf = (path: readonly Point[]): Side[] => path.slice(1).flatMap(([bx, by], i) => {
  const [ax, ay] = path[i];
  const long = Math.hypot(bx - ax, by - ay);
  return long ? [{ ax, ay, bx, by, long, nx: (by - ay) / long, ny: (ax - bx) / long }] : [];
});

/* Los lados, agrupados entre esquinas. Un contorno cerrado empieza en una, si
   la tiene. */
function runsOf(points: readonly Point[], closed: boolean) {
  const sides = sidesOf(closed ? [...points, points[0]] : points);
  const turns = (i: number) => {
    const before = sides[(i || sides.length) - 1];
    return before.nx * sides[i].nx + before.ny * sides[i].ny < SMOOTH;
  };
  const first = closed ? Math.max(0, sides.findIndex((_, i) => turns(i))) : 0;
  const sorted = [...sides.slice(first), ...sides.slice(0, first)];
  const runs: Side[][] = [];
  sorted.forEach((side, i) => {
    const before = sorted[i - 1];
    if (!before || before.nx * side.nx + before.ny * side.ny < SMOOTH) runs.push([side]);
    else runs[runs.length - 1].push(side);
  });
  return { runs, round: closed && !turns(first) };
}

/* Puntos a la misma distancia sobre el trazo, con la normal hacia fuera. Cada
   esquina recibe el suyo y las curvas no enseñan sus lados. `shift` corre los
   puntos esa parte de la separación, para alternar filas. */
export function walk(points: readonly Point[], gap: number, closed: boolean, shift = 0): Step[] {
  const { runs, round } = runsOf(points, closed);
  const steps: Step[] = [];
  runs.forEach((run, index) => {
    const total = run.reduce((sum, { long }) => sum + long, 0);
    const count = Math.max(round ? 6 : 1, Math.round(total / gap));
    const before = runs[(index || runs.length) - 1];
    const last = index === runs.length - 1 && !closed && !shift;
    let at = 0;
    let passed = 0;
    for (let i = 0; i < count + Number(last); i++) {
      const want = Math.min(total, total * (i + shift) / count);
      while (at < run.length - 1 && passed + run[at].long < want) passed += run[at++].long;
      const side = run[at];
      const u = Math.min(1, (want - passed) / side.long);
      /* La normal gira poco a poco, de la mitad de un lado a la del siguiente. */
      const next = run[u < 0.5 ? at - 1 : at + 1] ?? (round ? run[u < 0.5 ? run.length - 1 : 0] : side);
      const mix = Math.abs(u - 0.5);
      let nx = side.nx * (1 - mix) + next.nx * mix;
      let ny = side.ny * (1 - mix) + next.ny * mix;
      if (!i && !shift && !round && (closed || index)) {
        const { nx: bx, ny: by } = before[before.length - 1];
        [nx, ny] = [bx + side.nx, by + side.ny];
      }
      const long = Math.hypot(nx, ny) || 1;
      steps.push({ x: side.ax + (side.bx - side.ax) * u, y: side.ay + (side.by - side.ay) * u, nx: nx / long, ny: ny / long });
    }
  });
  return steps;
}
