export type Point = readonly [x: number, y: number];
/* Un contorno cerrado, en sentido contrario a las agujas. Al revés, es un hueco. */
export type Ring = readonly Point[];

const TURN = 2 * Math.PI;
const STEPS = 144;

export function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 12): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = from + (to - from) * i / steps;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const;
  });
}

export const disc = (r: number): Ring => arc(0, 0, r, 0, TURN, STEPS).slice(1);
/* El mismo contorno, como hueco. */
export const cut = (ring: Ring): Ring => [...ring].reverse();
export const moved = (ring: Ring, x: number, y: number): Ring => ring.map(([a, b]) => [a + x, b + y] as const);

export const scaled = (ring: Ring, size: number): Ring => ring.map(([x, y]) => [x * size, y * size] as const);

export function plate(w: number, h: number, r: number): Ring {
  const x = w / 2 - r;
  const y = h / 2 - r;
  const corner = TURN / 4;
  return [
    ...arc(x, y, r, 0, corner), ...arc(-x, y, r, corner, 2 * corner),
    ...arc(-x, -y, r, 2 * corner, 3 * corner), ...arc(x, -y, r, 3 * corner, TURN),
  ];
}

/* Dientes de flancos inclinados entre dos radios. */
export function gear(teeth: number, root: number, tip: number): Ring {
  const ring: Point[] = [];
  for (let tooth = 0; tooth < teeth; tooth++) {
    const pitch = TURN / teeth;
    const start = tooth * pitch;
    ring.push(...arc(0, 0, root, start - 0.5 * pitch + 0.25 * pitch, start - 0.25 * pitch, 2).slice(0, 1));
    ring.push(...arc(0, 0, tip, start - 0.13 * pitch, start + 0.13 * pitch, 3));
    ring.push(...arc(0, 0, root, start + 0.25 * pitch, start + 0.75 * pitch, 4).slice(0, -1));
  }
  return ring;
}

/* Escudo: hombros suaves y dos curvas hasta la punta. */
export function shield(w: number, h: number): Ring {
  const side: Point[] = [];
  const top = h / 2;
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    side.push([w / 2 * u, top - 0.13 * h * u ** 1.7]);
  }
  /* Más puntos hacia la punta, donde la curva se cierra. */
  for (let i = 1; i <= 56; i++) {
    const u = 1 - (1 - i / 56) ** 2;
    side.push([w / 2 * Math.sqrt(1 - u ** 2.7), top - 0.13 * h - 0.87 * h * (0.16 * u + 0.84 * u ** 1.12)]);
  }
  const mirror = side.slice(1, -1).reverse().map(([x, y]) => [-x, y] as const);
  return [...side, ...mirror].reverse();
}

/* El trazo, partido en sus esquinas. */
export function straight(path: readonly Point[]): Point[][] {
  const runs: Point[][] = [[path[0]]];
  for (let i = 1; i < path.length; i++) {
    runs[runs.length - 1].push(path[i]);
    if (i === path.length - 1) break;
    const [[ax, ay], [bx, by], [cx, cy]] = path.slice(i - 1, i + 2);
    const before = Math.atan2(by - ay, bx - ax);
    const after = Math.atan2(cy - by, cx - bx);
    if (Math.cos(after - before) < 0.8) runs.push([path[i]]);
  }
  return runs;
}
