import { type Cloud, Dust } from "./cloud";
import { ROW } from "./fill";
import { jointOf, seamOf, wedge } from "./joint";
import { type Point, straight } from "./outline";
import { skin } from "./skin";
import { type Step, walk } from "./walk";

const TURN = 2 * Math.PI;

/* Un punto del tramo, contado en pasos. */
function along(steps: readonly Step[], at: number): Step {
  const i = Math.min(steps.length - 2, Math.floor(at));
  const [a, b, u] = [steps[i], steps[i + 1], at - i];
  const mix = (side: keyof Step) => a[side] + (b[side] - a[side]) * u;
  return { x: mix("x"), y: mix("y"), nx: mix("nx"), ny: mix("ny") };
}

/* Un trazo redondo. Sus tramos se acoplan en las esquinas, sin granos de uno
   dentro de otro, y los extremos terminan en media esfera. Los granos siguen
   el orden del recorrido. */
export function tube(size: number, path: readonly Point[], radius: number, ink = 0): Cloud {
  const dust = new Dust();
  const gap = size * 0.88;
  if (radius < gap * 0.8) return thread(dust, size, path, radius, ink);

  const count = Math.max(1, Math.round(TURN * radius / gap));
  const put = ({ x, y, nx, ny }: Step, side: number, nz: number, lift = 0) => {
    const [ox, oy] = [nx * side - ny * lift, ny * side + nx * lift];
    dust.add(x + ox * radius, y + oy * radius, nz * radius, ox, oy, nz, ink);
  };
  /* Media esfera, hacia delante o hacia atrás. */
  const rows = Math.max(1, Math.round(TURN / 4 * radius / (gap * ROW)));
  const cap = (step: Step, way: 1 | -1, shift: number) => {
    for (let i = 1; i <= rows; i++) {
      const row = way > 0 ? i : rows + 1 - i;
      const lift = Math.sin(TURN / 4 * row / rows);
      const flat = Math.sqrt(Math.max(0, 1 - lift * lift));
      const around = Math.max(1, Math.round(count * flat));
      for (let j = 0; j < around; j++) {
        const angle = TURN * (j + ((row + shift) % 2) / 2) / around;
        put(step, Math.cos(angle) * flat, Math.sin(angle) * flat, way * lift);
      }
    }
  };

  const runs = straight(path).map((run) => walk(run, gap * ROW, false));
  const joints = runs.slice(1).map((run, i) => jointOf(runs[i][runs[i].length - 1], run[0]));
  /* Las filas se alternan a tresbolillo también al pasar de un tramo a otro. */
  let shift = 0;
  cap(runs[0][0], -1, 0);
  runs.forEach((steps, index) => {
    const last = joints[index];
    const end = steps.length - 1;
    const pace = Math.hypot(steps[1].x - steps[0].x, steps[1].y - steps[0].y) / radius;
    for (const [angle, at] of skin(end * pace, end, count, shift, joints[index - 1], last)) {
      put(along(steps, at / pace), Math.cos(angle), Math.sin(angle));
    }
    shift += end + 1;
    if (!last) return;
    /* La costura mira entre los dos tramos. */
    const { before: { x, y, nx, ny }, after } = last;
    for (const { x: angle, y: cut } of seamOf(last, gap * 0.9 / radius)) {
      const [side, nz] = [Math.cos(angle), Math.sin(angle)];
      const [px, py] = [x + (nx * side + ny * cut) * radius, y + (ny * side - nx * cut) * radius];
      dust.add(px, py, nz * radius, (nx + after.nx) * side, (ny + after.ny) * side, 2 * nz, ink);
    }
    for (let i = 0; i < count; i++) {
      const angle = TURN * (i + ((shift - 1) % 2) / 2) / count;
      for (const [ox, oy] of wedge(last, angle, gap * ROW / radius)) put({ x, y, nx: ox, ny: oy }, Math.cos(angle), Math.sin(angle));
    }
  });
  const ending = runs[runs.length - 1];
  cap(ending[ending.length - 1], 1, shift - 1);
  return dust.cloud;
}

/* Un trazo más fino que el grano es una sola fila, siempre del mismo grosor. */
function thread(dust: Dust, gap: number, path: readonly Point[], radius: number, ink: number) {
  const weight = Math.max(0.62, radius / (gap * 0.47));
  for (const { x, y } of walk(path, gap * weight * 0.92, false)) dust.add(x, y, 0, 0, 0, 1, Math.max(ink, 0.8), weight);
  return dust.cloud;
}
