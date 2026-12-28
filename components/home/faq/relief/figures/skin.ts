import { cutOf, type Joint, seamOf } from "./joint";
import { settle } from "./settle";

const TURN = 2 * Math.PI;
/* Separaciones que se deja libre junto a la costura y franja que se acomoda. */
const CLEAR = 0.45;
const SOFT = 5;
const ROUNDS = 3;

/* La piel de un tramo recto o curvo, desenrollada: parejas de ángulo y avance,
   todo en radios. Las filas se alternan. Junto a una esquina los granos se
   empujan contra la costura hasta quedar a la misma distancia. */
export function skin(long: number, rows: number, count: number, shift: number, first?: Joint, last?: Joint) {
  const gap = TURN / count;
  const seams = [first, last].flatMap((joint) => (joint ? [{ joint, spots: seamOf(joint, gap * 0.9) }] : []));
  const spots = seams.flatMap(({ joint, spots }) =>
    spots.map((spot) => ({ ...spot, y: joint === first ? spot.y : long - spot.y })));
  const loose: number[] = [];
  const near: number[] = [];
  const calm: number[] = [];
  for (let row = 0; row <= rows; row++) {
    const at = long * row / rows;
    for (let i = 0; i < count; i++) {
      /* De la espalda a la espalda: ahí queda el corte, donde no se ve. */
      const angle = TURN * ((i + ((row + shift) % 2) / 2) / count - 0.25);
      let away = Infinity;
      for (const { joint } of seams) {
        const side = Math.cos(angle) * joint.inside;
        const from = joint === first ? at : long - at;
        const steep = Math.hypot(1, Math.sin(angle) * joint.short);
        if (side > 0) away = Math.min(away, (from - cutOf(joint, angle)) / steep);
        /* Por fuera, los dos tramos ya se tocan junto al eje de la esquina. */
        else if (joint === first && !row && joint.turn * -side < gap * 0.7) away = -1;
      }
      if (away < gap * CLEAR) continue;
      (away < gap * SOFT ? loose : away < gap * (SOFT + 2) ? near : calm).push(angle, at);
    }
  }
  for (let i = 0; seams.length && i < ROUNDS; i++) settle(loose, near, spots, gap);
  const all = [...calm, ...near, ...loose];
  const pairs = Array.from({ length: all.length / 2 }, (_, i) => [all[i * 2], all[i * 2 + 1]] as const);
  return pairs.sort((a, b) => a[1] - b[1]);
}
