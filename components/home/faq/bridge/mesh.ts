import { type Bend, type Frame, glowAt } from "./frame";
import type { Grid } from "./grid";
import { ringAt } from "./horn";
import type { Pen } from "./pen";
import { mix, smooth } from "./pull";

/* La luz de la página: desde arriba a la izquierda y algo de frente. */
const LIGHT = [-0.27, -0.68, 0.58] as const;
/* Aire entre los granos y el trazo de los labios. */
const CLEAR = 1.9;

/* La superficie de la bocina, grabada a puntos como las figuras. La trama no se
   mueve: la bocina pasa por debajo y cada grano engorda o se afina con su luz. */
export function drawMesh(pen: Pen, frame: Frame, bend: Bend, { across, down }: Grid) {
  const { top, horn, long, girth, shown, axis } = frame;
  if (!shown || !long) return;
  const widest = horn.lip * girth;
  const grain = across / 3;
  for (let column = 1; column * across < horn.length * long + bend(top); column++) {
    const x = -column * across;
    for (let row = -Math.ceil(widest / down) + (column % 2) / 2; row * down < widest; row++) {
      const y = top + row * down;
      const away = -x - bend(y);
      const at = away > 0 && ringAt(horn, away / long);
      if (!at) continue;
      const ring = at.ring * girth;
      const up = y - axis(away);
      const room = ring - Math.abs(up) - CLEAR;
      if (room < 0) continue;
      const tone = lightOn(up / ring, at.tilt);
      /* Junto a la fibra la trama se disuelve y deja la boca abierta. */
      const depth = smooth(away / 30 + 0.05);
      pen.grain({
        x,
        y,
        half: grain * mix(1.2, 0.56, tone) * mix(0.72, 1, depth),
        tone: 0.04 + 0.72 * tone,
        alpha: shown * smooth(room + 0.4) * mix(0.3, 1, depth),
        pulse: glowAt(frame, away),
      });
    }
  }
}

/* De 0, en sombra, a 1. La boca mira a la pregunta y el cuello, hacia fuera. */
function lightOn(sin: number, tilt: number) {
  const side = Math.sqrt(1 - tilt * tilt);
  const facing = -tilt * LIGHT[0] + side * (sin * LIGHT[1] + Math.sqrt(1 - sin * sin) * LIGHT[2]);
  return Math.min(1, Math.max(0, 0.42 + 0.62 * facing));
}
