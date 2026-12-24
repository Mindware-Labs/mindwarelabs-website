import { type Bend, type Frame, trail } from "./frame";
import type { Pen } from "./pen";
import { smooth } from "./pull";

const GAP = 3.1;

/* El hilo de granos que nace del punto y se deshace dentro de la bocina. */
export function drawThread(pen: Pen, { run, horn, fit, axis, pull }: Frame, bend: Bend, top: number) {
  if (!pull.reach) return;
  const fade = horn.fade * fit;
  const throat = horn.length * fit;
  const end = run + (fade - run) * smooth(pull.reach);
  const signal = run + (fade - run) * pull.crossed;
  const base = bend(top);
  for (let away = run - GAP; away > end; away -= GAP) {
    const pulse = pull.spark * trail(away - signal, 26);
    /* Sale con el cuerpo del punto y se afina hasta la garganta. */
    const radius = 0.78 + 0.34 * smooth(1 - (run - away) / 70);
    const x = -away - base * smooth(1 - away / run);
    pen.grain(x, axis(away), radius * (1 + 0.6 * pulse), 0.26, smooth((away - fade) / (throat - fade)), pulse);
  }
}

/* La fibra, estirada hasta el hilo. */
export function drawHorn(pen: Pen, { run, horn, fit, axis, pull }: Frame, bend: Bend) {
  const { stretch, spark, crossed, beat } = pull;
  const pulled = Math.abs(stretch);
  /* Señalada, la fibra solo se curva. La bocina asoma al tirar más de ella. */
  const shown = smooth((pulled - 0.19) * 2.2);
  if (!shown) return;
  /* Lo que cede poco también se estrecha. */
  const girth = 0.55 + 0.45 * Math.min(1, pulled);
  const signal = run * (1 - crossed);
  const lit = spark * smooth(beat / 0.05) * (pull.descended ? 1 - smooth(pull.descended * 1.6) : 1);
  const { grains } = horn;
  for (let at = 0; at < grains.length; at += 5) {
    /* Encogida, se queda con menos anillos para no volverse una mancha. */
    const rank = grains[at + 4];
    const room = rank ? smooth((pulled * fit - 0.24 * rank) / 0.3) : 1;
    if (!room) continue;
    const away = grains[at] * fit * stretch;
    const y = axis(away) + grains[at + 1] * girth;
    const tone = grains[at + 3];
    const pulse = lit * trail(away - signal, 20);
    pen.grain(-away - bend(y), y, grains[at + 2] * (1 + 0.45 * pulse), tone, shown * room * (1 - 0.34 * tone), pulse);
  }
}
