import { STRIDE } from "../../../faq/relief/figures/cloud";
import { arc, plate, type Ring } from "../../../faq/relief/figures/outline";
import { slab } from "../../../faq/relief/figures/slab";
import type { Loom } from "./loom";

/* El sobre tiene tres planos. Cada pliegue sobresale del anterior para que
   proyecte su propia sombra con la misma luz que las figuras de las preguntas. */
const bottom: Ring = [
  ...arc(-76, -45, 10, Math.PI * 1.28, Math.PI * 1.5),
  ...arc(76, -45, 10, Math.PI * 1.5, Math.PI * 1.72),
  ...arc(0, -8, 12, Math.PI * 0.28, Math.PI * 0.72),
];
const flap: Ring = [
  ...arc(76, 45, 10, Math.PI * 0.22, Math.PI * 0.5),
  ...arc(-76, 45, 10, Math.PI * 0.5, Math.PI * 0.78),
  ...arc(0, -6, 14, Math.PI * 1.22, Math.PI * 1.78),
];

export function letter(loom: Loom, gap: number) {
  const fold = (ring: Ring, z: number, depth: number, ink: number) => {
    const cloud = slab(gap, [ring], depth, 1.8, { ink });
    for (let i = 0; i < cloud.length; i += STRIDE) {
      const x = cloud[i];
      /* Al enviar, el papel se recoge en el vértice de la marca. */
      loom.add(
        [x, cloud[i + 1], cloud[i + 2] + z, cloud[i + 4], cloud[i + 5], cloud[i + 6]],
        [-40, -80, 0, 0, 0, 1],
        { side: Math.sign(x), way: Math.abs(x), part: "letter", ink: cloud[i + 3], size: cloud[i + 7], mark: 0, turn: 0 },
      );
    }
  };
  fold(plate(172, 110, 10), 0, 11, 0.22);
  /* La separación evita que a baja densidad de pantalla se vea el plano
     de atrás a través del pliegue. */
  const lift = Math.max(4, gap * 1.8);
  fold(bottom, lift, lift, 0.07);
  fold(flap, lift * 2 + 2, lift, 0);
}
