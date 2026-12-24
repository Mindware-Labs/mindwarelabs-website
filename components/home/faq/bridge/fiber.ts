import { type Bend, type Frame, trail } from "./frame";
import type { Pen } from "./pen";
import { smooth } from "./pull";

/* Granos de cada hebra, en píxeles: separación, vuelta completa y vuelo. */
const STEP = 3.3;
const TWIST = 58;
const SWAY = 1.7;
/* Lo que tardan en deshacerse los extremos. */
const HEAD = 64;
const FOOT = 120;

/* Azar repetible entre 0 y 1. */
const chance = (index: number) => {
  const value = Math.sin(index * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/* La fibra: dos hebras de granos que giran una alrededor de la otra. La de
   delante es mayor y más nítida. `grown` es lo que ha crecido, de 0 a 1. */
export function drawFiber(pen: Pen, frames: readonly Frame[], bend: Bend, height: number, grown: number) {
  const tip = grown * (height + HEAD);
  for (let strand = 0; strand < 2; strand++) {
    for (let index = strand / 2; index * STEP < height; index++) {
      const y = index * STEP;
      const seed = chance(index * 2 + strand);
      const turn = 2 * Math.PI * (y / TWIST + strand / 2) + 0.7 * Math.sin(y / 83);
      const near = 0.5 + 0.5 * Math.sin(turn);
      const shown = smooth(y / HEAD) * smooth((height - y) / FOOT) * smooth((tip - y) / HEAD);
      if (shown < 0.01) continue;

      const x = SWAY * (0.75 + 0.25 * Math.sin(y / 61)) * Math.cos(turn) - bend(y);
      const { lit, pulse } = lightAt(frames, y);
      const radius = (0.52 + 0.36 * near) * (0.86 + 0.28 * seed);
      /* De ciruela claro, arriba, a amatista. Encendida, un tono más honda. */
      const depth = 0.62 - 0.3 * (y / height) - 0.42 * lit + 0.14 * (seed - 0.5);
      pen.grain(x, y, radius * (1 + 0.16 * lit + 0.55 * pulse), depth, shown * (0.42 + 0.34 * near + 0.24 * lit), pulse);
    }
  }
}

/* Lo encendido baja desde el labio de la bocina, detrás de la señal. */
function lightAt(frames: readonly Frame[], y: number) {
  let lit = 0;
  let pulse = 0;
  for (const { top, foot, horn: { radius }, pull } of frames) {
    const lip = top + radius * 0.72;
    if (y < lip || !pull.glow) continue;
    const head = lip + (foot - lip) * smooth(pull.drop);
    lit = Math.max(lit, pull.glow * smooth((y - lip) / 20) * smooth((head - y) / 14 + 0.5));
    if (!pull.spark || !pull.descended) continue;
    const front = lip + (foot - lip) * pull.descended;
    pulse = Math.max(pulse, pull.spark * trail(front - y, 34));
  }
  return { lit, pulse };
}
