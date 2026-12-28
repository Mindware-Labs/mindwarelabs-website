import { Crowd } from "./crowd";
import { crossings, inside, Rim } from "./face";
import type { Point, Ring } from "./outline";
import { settle } from "./settle";
import { type Step, walk } from "./walk";

/* Filas alternas a media separación: el grano más regular que hay. */
export const ROW = Math.sqrt(3) / 2;
/* Franja que se acomoda entre las filas del contorno y las rectas. */
const SEAM = 3;

/* Reparte los granos de una cara, como parejas de números. Junto al contorno
   van en filas paralelas a él, tantas como pida `band`. En el centro, en filas
   rectas. Entre unas y otras, los granos se empujan hasta quedar a la misma
   distancia. */
export function fill(gap: number, rings: readonly Ring[], edges: readonly Step[], lines: readonly Step[], band: number) {
  const rows = Math.min(5, Math.max(2, Math.ceil(band / (gap * ROW))));
  const deep = gap * (0.82 + ROW * (rows - 1));
  const rim = new Rim(edges, deep + gap * SEAM);
  const crowd = new Crowd(gap * 0.74);
  for (const { x, y } of [...edges, ...lines]) crowd.add(x, y);

  /* Solo la primera fila queda sujeta: las demás ceden donde dos lados se
     encuentran. */
  const fixed: number[] = [];
  const loose: number[] = [];
  for (let row = 0; row < rows; row++) {
    for (const ring of rings) {
      for (const { x, y } of follow(ring, gap, gap * (0.82 + ROW * row), rim, (row % 2) / 2)) {
        if (!crowd.fits(x, y)) continue;
        crowd.add(x, y);
        (row ? loose : fixed).push(x, y);
      }
    }
  }

  const near = lines.length ? new Rim(lines, gap * SEAM) : undefined;
  const across = Math.ceil(Math.max(...rings[0].map(([x]) => Math.abs(x))) / gap);
  const down = Math.ceil(Math.max(...rings[0].map(([, y]) => Math.abs(y))) / (gap * ROW));
  for (let row = -down; row <= down; row++) {
    const y = row * gap * ROW;
    const cuts = crossings(rings, y);
    for (let column = -across; column <= across; column++) {
      const x = (column + (row % 2 ? 0.5 : 0)) * gap;
      if (!inside(cuts, x)) continue;
      if (!rim.near(x, y) && !near?.near(x, y)) fixed.push(x, y);
      else if (crowd.fits(x, y)) loose.push(x, y);
    }
  }
  settle(loose, fixed, [...edges, ...lines], gap);
  return [loose, fixed];
}

/* Una fila a la distancia `away` del contorno, hacia dentro. Donde dos lados se
   encuentran, cada uno termina al llegar a la fila del otro. */
function follow(ring: Ring, gap: number, away: number, rim: Rim, shift: number): Step[] {
  const spots = walk(ring, gap * 0.4, true).map(({ x, y, nx, ny }) => [x - nx * away, y - ny * away] as const);
  const free = spots.map(([x, y]) => !rim.near(x, y) || rim.away > away * 0.985);
  const start = free.indexOf(false);
  if (start < 0) return walk(spots, gap, true, shift);
  const runs: Point[][] = [[]];
  for (let i = 1; i <= spots.length; i++) {
    const at = (start + i) % spots.length;
    if (free[at]) runs[runs.length - 1].push(spots[at]);
    else if (runs[runs.length - 1].length) runs.push([]);
  }
  return runs.flatMap((run) => (run.length > 1 ? walk(run, gap, false, shift) : []));
}
