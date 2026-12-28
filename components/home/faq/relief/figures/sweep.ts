import { type Point, straight } from "./outline";
import { type Corner, Shell, type Solid } from "./shell";

const TURN = 2 * Math.PI;
/* Lados de un trazo redondo y filas de cada extremo. */
const SIDES = 28;
const ROWS = 7;

type Hoop = readonly Corner[];

function join(shell: Shell, hoops: readonly Hoop[]) {
  for (let row = 1; row < hoops.length; row++) {
    const [a, b] = [hoops[row - 1], hoops[row]];
    for (let i = 0; i < a.length; i++) shell.quad(a[i], a[(i + 1) % a.length], b[i], b[(i + 1) % a.length]);
  }
}

/* Un aro en ese punto: `lift` lo adelanta por el recorrido y lo cierra. */
const hoop = ([x, y]: Point, [nx, ny]: Point, radius: number, lift: number, way: number): Hoop => {
  const flat = Math.sqrt(Math.max(0, 1 - lift * lift));
  return Array.from({ length: SIDES }, (_, i): Corner => {
    const [side, nz] = [Math.cos(TURN * i / SIDES) * flat, Math.sin(TURN * i / SIDES) * flat];
    const up = [nx * side - ny * lift, ny * side + nx * lift, nz] as const;
    return { at: [x + up[0] * radius, y + up[1] * radius, nz * radius], up, way, satin: true };
  });
};

/* La superficie de un trazo redondo. Cada tramo termina en media esfera, así
   que en las esquinas se funden dos esferas iguales. */
export function sweep(path: readonly Point[], radius: number, ink = 0): Solid {
  const shell = new Shell(ink);
  const total = path.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - path[i][0], y - path[i][1]), 0);
  let passed = 0;
  for (const run of straight(path)) {
    const sides = run.slice(1).map(([x, y], i) => {
      const long = Math.hypot(x - run[i][0], y - run[i][1]);
      return { long, normal: [(y - run[i][1]) / long, (run[i][0] - x) / long] as const };
    });
    const hoops = run.map((spot, i) => {
      const [a, b] = [sides[Math.max(0, i - 1)].normal, sides[Math.min(sides.length - 1, i)].normal];
      const long = Math.hypot(a[0] + b[0], a[1] + b[1]);
      if (i) passed += sides[i - 1].long;
      return { spot, normal: [(a[0] + b[0]) / long, (a[1] + b[1]) / long] as const, way: passed / total };
    });
    const cap = (index: number, end: 1 | -1) => {
      const { spot, normal, way } = hoops[index];
      return Array.from({ length: ROWS }, (_, row) => hoop(spot, normal, radius, end * Math.sin(TURN / 4 * (row + 1) / ROWS), way));
    };
    join(shell, [
      ...cap(0, -1).reverse(),
      ...hoops.map(({ spot, normal, way }) => hoop(spot, normal, radius, 0, way)),
      ...cap(hoops.length - 1, 1),
    ]);
  }
  return shell.solid;
}

/* Una esfera: dos medias esferas que se tocan. */
export function globe(radius: number, ink: number): Solid {
  const shell = new Shell(ink);
  join(shell, Array.from({ length: 4 * ROWS + 1 }, (_, row) => hoop([0, 0], [1, 0], radius, Math.sin(TURN / 4 * (row / (2 * ROWS) - 1)), 0)));
  return shell.solid;
}
