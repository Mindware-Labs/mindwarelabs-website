import { STRIDE } from "../../../faq/relief/figures/cloud";
import { arc, plate, type Ring } from "../../../faq/relief/figures/outline";
import { slab } from "../../../faq/relief/figures/slab";
import type { Loom } from "./loom";

/* El sobre tiene tres planos. Cada pliegue sobresale del anterior para que
   proyecte su propia sombra con la misma luz que las figuras de las preguntas. */
/* El borde recto llega tangente tanto a las esquinas como a la punta.
   Con la misma inclinación se traza el filete interior de la solapa. */
function fold(up: boolean, inset = 0): Ring {
  const x = up ? 75 : 77;
  const y = up ? 50 : 51;
  const tip = up ? -6 : 8;
  const corner = 55 - y;
  const radius = up ? 14 : 12;
  const angle = Math.acos((radius - corner) / Math.hypot(x, y - tip)) - Math.atan2(y - tip, x);
  const ring = [
    ...arc(x, y, corner - inset, -angle, Math.PI / 2),
    ...arc(-x, y, corner - inset, Math.PI / 2, Math.PI + angle),
    ...arc(0, tip, radius - inset, Math.PI + angle, 2 * Math.PI - angle, 24),
  ];
  return up ? ring : ring.reverse().map(([x, y]) => [x, -y] as const);
}

export const HALF_WIDTH = 86;
const bottom = fold(false);
const flap = fold(true);
const border = fold(true, 4.4);

/* La nube de entrada y la superficie comparten cantos, altura y tinta.
   La separación evita que asome el fondo entre los granos de la solapa. */
export function foldsOf(gap: number) {
  const lift = Math.max(4, gap * 1.8);
  return [
    { ring: plate(2 * HALF_WIDTH, 110, 10), z: 0, depth: 11, bevel: 3.2, ink: 0.28 },
    { ring: bottom, z: lift, depth: lift, bevel: 2.6, ink: 0.1 },
    { ring: flap, z: lift * 2 + 2, depth: lift, bevel: 2.4, ink: 0.055, etched: [border] },
  ];
}

export function letter(loom: Loom, gap: number) {
  for (const { ring, z, depth, bevel, ink, etched } of foldsOf(gap)) {
    const cloud = slab(gap, [ring], depth, bevel, { ink, etched });
    for (let i = 0; i < cloud.length; i += STRIDE) {
      const x = cloud[i];
      /* Al enviar, el papel se recoge en el vértice de la marca. */
      loom.add(
        [x, cloud[i + 1], cloud[i + 2] + z, cloud[i + 4], cloud[i + 5], cloud[i + 6]],
        [-40, -80, 0, 0, 0, 1],
        { side: Math.sign(x), way: Math.abs(x), part: "letter", ink: cloud[i + 3], size: cloud[i + 7], mark: 0, turn: 0 },
      );
    }
  }
}
