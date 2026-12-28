import { type Step, walk } from "./walk";

/* Una esquina entre dos tramos de un trazo redondo. Por dentro sus superficies
   se cortan en una costura y por fuera las une un gajo de esfera. */
export type Joint = {
  before: Step;
  after: Step;
  /* Lado de la normal que queda por dentro. */
  inside: number;
  /* Radianes que gira el trazo y lo que se acorta cada tramo por dentro,
     respecto al radio. */
  turn: number;
  short: number;
};

export function jointOf(before: Step, after: Step): Joint {
  const turn = Math.acos(Math.min(1, Math.max(-1, before.nx * after.nx + before.ny * after.ny)));
  const inside = Math.sign(before.ny * after.nx - before.nx * after.ny) || 1;
  return { before, after, inside, turn, short: Math.tan(turn / 2) };
}

/* Lo que se acorta un tramo en ese ángulo de su contorno, en radios. */
export const cutOf = ({ inside, short }: Joint, angle: number) => Math.max(0, Math.cos(angle) * inside) * short;

/* La costura, de delante atrás: ángulo y corte de granos a la misma distancia,
   `gap` radianes. */
export function seamOf(joint: Joint, gap: number): Step[] {
  const curve = Array.from({ length: 49 }, (_, i) => {
    const angle = Math.PI / 2 - joint.inside * Math.PI * i / 48;
    return [angle, cutOf(joint, angle)] as const;
  });
  return walk(curve, gap, false);
}

/* Normales del gajo que cierra el vértice en ese ángulo. */
export function wedge({ before, after, inside, turn }: Joint, angle: number, gap: number) {
  const side = Math.cos(angle) * inside;
  const count = side < 0 ? Math.round(turn * -side / gap) : 0;
  return Array.from({ length: Math.max(0, count - 1) }, (_, i) => {
    const u = (i + 1) / count;
    const [a, b] = [Math.sin((1 - u) * turn) / Math.sin(turn), Math.sin(u * turn) / Math.sin(turn)];
    return [before.nx * a + after.nx * b, before.ny * a + after.ny * b] as const;
  });
}
