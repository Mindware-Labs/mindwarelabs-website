import { Rim } from "./face";
import type { Point, Ring } from "./outline";
import { type Corner, Shell, type Solid } from "./shell";
import type { Finish } from "./slab";
import { walk } from "./walk";

/* Tinta de las aristas y de las líneas grabadas. */
const EDGE = 0.86;
const ETCH = 0.6;
/* Un cambio de dirección mayor es una esquina: ahí la luz cambia de golpe. */
const SMOOTH = 0.9;
/* Filas de un bisel. Uno más ancho que `DOME` abomba la cara entera. */
const BEVEL = 4;
const DOME = 8;
const ROWS = 20;
/* Un canto más bajo y un marco más estrecho van lisos. */
const NARROW = 16;
const SLIM = 12;

type Side = { from: number; to: number; first: Point; last: Point };

/* Los lados de un contorno, con su normal en cada extremo, y hacia dónde se
   mete cada vértice para que los lados avancen lo mismo. */
function trace(ring: Ring) {
  const count = ring.length;
  const flat = ring.map(([x, y], i) => {
    const [bx, by] = ring[(i + 1) % count];
    const long = Math.hypot(bx - x, by - y) || 1;
    return [(by - y) / long, (x - bx) / long] as const;
  });
  const joins = ring.map((_, i) => {
    const [a, b] = [flat[(i || count) - 1], flat[i]];
    const same = a[0] * b[0] + a[1] * b[1];
    const pull = 1 / Math.max(0.4, 1 + same);
    return { smooth: same > SMOOTH, miter: [(a[0] + b[0]) * pull, (a[1] + b[1]) * pull] as const };
  });
  const sides = ring.map((_, i): Side => {
    const to = (i + 1) % count;
    return { from: i, to, first: joins[i].smooth ? joins[i].miter : flat[i], last: joins[to].smooth ? joins[to].miter : flat[i] };
  });
  const inset = (away: number): Ring => ring.map(([x, y], i) => [x - joins[i].miter[0] * away, y - joins[i].miter[1] * away] as const);
  return { sides, inset };
}

/* La superficie de la misma pieza que `slab`: canto, bisel y cara. */
export function plank(rings: readonly Ring[], depth: number, bevel: number, { ink = 0, etched = [], satin = rings.length > 1 && slim(rings) }: Finish = {}): Solid {
  const shell = new Shell(ink);
  const drop = Math.min(bevel * 0.6, depth * 0.7);
  const domed = bevel > DOME;
  const tops = rings.map((ring) => {
    const { sides, inset } = trace(ring);
    const band = (outer: Ring, high: number, inner: Ring, low: number, plain: boolean, upOf: (n: Point, row: 0 | 1) => Corner["up"]) => {
      for (const { from, to, first, last } of sides) {
        const spot = (path: Ring, i: number, z: number, n: Point, row: 0 | 1): Corner => ({ at: [...path[i], z], up: upOf(n, row), satin: plain });
        shell.quad(spot(outer, from, high, first, 0), spot(outer, to, high, last, 0), spot(inner, from, low, first, 1), spot(inner, to, low, last, 1));
      }
    };
    band(ring, -drop, ring, -depth, depth < NARROW, ([x, y]) => [x, y, 0]);
    for (const z of [-drop, -depth]) for (const { from, to } of sides) shell.line([...ring[from], z], [...ring[to], z], EDGE);
    if (!drop || domed) return ring;
    for (let row = 0; row < BEVEL; row++) {
      const near = [row, row + 1].map((step) => 1 - step / BEVEL);
      const slope = near.map((part) => 2 * drop * part / bevel);
      const [outer, inner] = near.map((part) => inset(bevel * (1 - part)));
      band(outer, -drop * near[0] ** 2, inner, -drop * near[1] ** 2, true, ([x, y], at) => [x * slope[at], y * slope[at], 1]);
    }
    return inset(bevel);
  });
  if (domed) dome(shell, tops[0], drop, bevel);
  else lid(shell, tops[0], satin, tops[1]);
  for (const ring of etched) ring.forEach(([x, y], i) => shell.line([x, y, 0], [...ring[(i + 1) % ring.length], 0], ETCH));
  return shell.solid;
}

/* Si el hueco deja solo un marco. */
function slim([outer, hole]: readonly Ring[]) {
  const rim = new Rim(walk(outer, 1, true), SLIM);
  return hole.some(([x, y]) => rim.near(x, y));
}

/* La cara plana, del contorno al centro o al hueco. Los dos se recorren a la
   vez, por ángulo. */
function lid(shell: Shell, outer: Ring, satin: boolean, hole: Ring = [[0, 0]]) {
  const [cx, cy] = hole.reduce(([x, y], [a, b]) => [x + a / hole.length, y + b / hole.length], [0, 0]);
  const sorted = (ring: Ring) => {
    const list = ring.map(([x, y]) => ({ angle: Math.atan2(y - cy, x - cx), at: [x, y, 0] as const, up: [0, 0, 1] as const, satin })).sort((a, b) => a.angle - b.angle);
    return [...list, { ...list[0], angle: list[0].angle + 2 * Math.PI }];
  };
  const [wide, tight] = [sorted(outer), sorted(hole)];
  let [i, j] = [0, 0];
  while (i < wide.length - 1 || (hole.length > 1 && j < tight.length - 1)) {
    const next = hole.length < 2 || j === tight.length - 1 || (i < wide.length - 1 && wide[i + 1].angle <= tight[j + 1].angle);
    if (next) shell.face(wide[i], wide[++i], tight[j]);
    else shell.face(wide[i], tight[j], tight[++j]);
  }
}

/* Una cara abombada: se levanta según lo lejos que queda el borde. */
function dome(shell: Shell, ring: Ring, drop: number, bevel: number) {
  const rim = new Rim(walk(ring, 0.8, true), bevel);
  const rows = Array.from({ length: ROWS + 1 }, (_, row) => ring.map(([x, y]): Corner => {
    const [px, py] = [x * (1 - row / ROWS), y * (1 - row / ROWS)];
    const edge = rim.near(px, py);
    const near = edge ? Math.max(0, 1 - rim.away / bevel) : 0;
    const slope = 2 * drop * near / bevel;
    return { at: [px, py, -drop * near * near], up: [(edge?.nx ?? 0) * slope, (edge?.ny ?? 0) * slope, 1] };
  }));
  for (let row = 0; row < ROWS; row++) {
    for (let i = 0; i < ring.length; i++) {
      const next = (i + 1) % ring.length;
      shell.quad(rows[row][i], rows[row][next], rows[row + 1][i], rows[row + 1][next]);
    }
  }
}
