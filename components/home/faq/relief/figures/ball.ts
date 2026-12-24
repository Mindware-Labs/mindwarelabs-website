import { type Cloud, Dust } from "./cloud";
import { ROW } from "./fill";

/* Una esfera. El ángulo áureo reparte los granos, como en un girasol visto de
   frente. */
export function ball(size: number, radius: number, ink: number): Cloud {
  const dust = new Dust();
  const gap = Math.min(size * 0.88, radius * 0.62);
  const count = Math.round(4 * Math.PI * radius * radius / (gap * gap * ROW));
  for (let i = 0; i < count; i++) {
    const nz = 1 - 2 * (i + 0.5) / count;
    const r = Math.sqrt(1 - nz * nz);
    const angle = i * 2.399963;
    const [nx, ny] = [r * Math.cos(angle), r * Math.sin(angle)];
    dust.add(nx * radius, ny * radius, nz * radius, nx, ny, nz, ink);
  }
  return dust.cloud;
}
