import { type Bend, type Frame, trail } from "./frame";
import type { Pen } from "./pen";
import { mix, smooth } from "./pull";

/* Píxeles entre dos nodos, los de una vuelta completa y el vuelo de cada hebra. */
const STEP = 4;
const TWIST = 120;
const SWAY = 2.5;
/* Lo que tardan en deshacerse los extremos, y en trenzarse de nuevo la fibra
   al dejar un labio. */
const HEAD = 64;
const FOOT = 72;
const LOOSEN = 34;

/* La fibra a cada altura: cuánto se ve y qué tono tiene en reposo, de ciruela
   claro, arriba, a amatista. Los labios que salen de ella parten de ahí. */
export type Look = { seen: (y: number) => number; tone: (y: number) => number };

/* `grown` es lo que ha crecido, de 0 a 1. */
export function lookOf(height: number, grown: number): Look {
  const tip = grown * (height + HEAD);
  return {
    seen: (y) => smooth(y / HEAD) * smooth((height - y) / FOOT) * smooth((tip - y) / HEAD),
    tone: (y) => 0.7 - 0.25 * y / height,
  };
}

/* Medio ancho y tono de lo que está delante, en reposo y encendido. */
export const bodyOf = (lit: number) => mix(0.62, 0.84, lit);
export const shadeOf = (rest: number, lit: number) => mix(rest, 0.08, lit);

/* La fibra: dos hebras que giran una alrededor de la otra. La de delante es más
   ancha y más oscura. Donde se abre una bocina se juntan, siguen por sus labios
   y dejan la boca casi vacía. */
export function drawFiber(pen: Pen, frames: readonly Frame[], bend: Bend, height: number, look: Look) {
  const rows = Array.from({ length: Math.ceil(height / STEP) + 1 }, (_, index) => {
    const y = index * STEP;
    return { y, base: -bend(y), seen: look.seen(y), ...openingAt(frames, y), ...lightAt(frames, y) };
  });
  for (const half of [0, 0.5]) {
    pen.stroke(rows.map(({ y, base, seen, twist, closed, lit, pulse }) => {
      const turn = 2 * Math.PI * (y / TWIST + half);
      const near = mix(1, 0.5 + 0.5 * Math.sin(turn), twist);
      return {
        x: base + SWAY * twist * Math.cos(turn),
        y,
        half: mix(0.4, bodyOf(lit), near),
        tone: shadeOf(look.tone(y), lit) + 0.45 * (1 - near),
        alpha: seen * closed * mix(0.45, 1, smooth(1.5 * near)),
        pulse,
      };
    }), "y");
  }
}

/* Cuánto se trenza y cuánto se ve la fibra junto a las bocinas. */
function openingAt(frames: readonly Frame[], y: number) {
  let twist = 1;
  let closed = 1;
  for (const { top, horn, girth, shown } of frames) {
    if (!shown) continue;
    const beyond = Math.abs(y - top) - horn.lip * girth;
    twist *= mix(1, smooth(beyond / LOOSEN), shown);
    closed *= mix(1, 0.08, shown * smooth(-beyond / (0.34 * horn.lip)));
  }
  return { twist, closed };
}

/* Lo encendido baja desde el labio de la bocina, detrás de la señal. */
function lightAt(frames: readonly Frame[], y: number) {
  let lit = 0;
  let pulse = 0;
  for (const { top, foot, horn, pull } of frames) {
    const lip = top + 0.6 * horn.lip;
    if (y < lip || !pull.glow) continue;
    const head = lip + (foot - lip) * smooth(pull.drop);
    lit = Math.max(lit, pull.glow * smooth((y - lip) / 20) * smooth((head - y) / 14 + 0.5));
    if (!pull.spark || !pull.descended) continue;
    const front = lip + (foot - lip) * pull.descended;
    pulse = Math.max(pulse, pull.spark * trail(front - y, 34));
  }
  return { lit, pulse };
}
