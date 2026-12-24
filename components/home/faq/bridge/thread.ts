import { bodyOf, type Look, shadeOf } from "./fiber";
import { type Bend, type Frame, glowAt } from "./frame";
import type { Grid } from "./grid";
import type { Node, Pen } from "./pen";
import { mix, smooth } from "./pull";

/* Píxeles que tarda el hilo en tomar toda su tinta. */
const RAMP = 100;
/* Lo que mide la punta mientras avanza. */
const TIP = 14;
/* Tonos del lápiz: el de la pregunta abierta y el más claro. */
const INK = 0.2;
const PALE = 1;

/* El punto del signo, redondo y entero. Cubre al de la letra, que casi nunca cae
   en el centro de un píxel y se ve torcido. */
export function drawDot(pen: Pen, frame: Frame, bend: Bend) {
  const { run, top, dot, pull: { reach } } = frame;
  if (!reach) return;
  const pulse = glowAt(frame, run - bend(top));
  pen.grain({ x: -run, y: top, half: dot * smooth(3 * reach), tone: INK, alpha: 1, pulse });
}

/* Un solo trazo. Sale muy claro del punto, para que el signo se lea limpio y no
   subrayado, gana tinta mientras cruza y sigue por el labio en sombra hasta la
   fibra. */
export function drawThread(pen: Pen, frame: Frame, bend: Bend, look: Look, { hair }: Grid) {
  const { run, top, axis, pull: { reach } } = frame;
  if (!reach && !frame.shown) return;
  const nodes = lipOf(frame, 1, bend, look, hair);
  const start = run - bend(top);
  for (let away = nodes.length ? -nodes[nodes.length - 1].x - bend(top) : 0; away < start;) {
    away = Math.min(start, away + 4);
    nodes.push({
      x: -away - bend(top),
      y: axis(away),
      half: hair,
      tone: toneAt(frame, bend, away),
      alpha: inkAt(frame, away),
      pulse: glowAt(frame, away),
    });
  }
  pen.stroke(nodes, "x");
}

/* El labio con luz: se separa del hilo en la garganta y sube a la fibra. */
export function drawLip(pen: Pen, frame: Frame, bend: Bend, look: Look, { hair }: Grid) {
  if (!frame.shown) return;
  pen.stroke(lipOf(frame, -1, bend, look, hair), "x");
}

/* De la fibra a la garganta por uno de los dos lados. */
function lipOf(frame: Frame, side: 1 | -1, bend: Bend, look: Look, hair: number): Node[] {
  const { run, horn, long, girth, axis, pull } = frame;
  if (!long) return [];
  return horn.rings.filter(({ away }) => away * long < run - TIP).map(({ away: rest, ring }) => {
    const away = rest * long;
    const y = axis(away) + side * ring * girth;
    const body = smooth(ring / 14);
    /* Junto a la fibra tiene su misma tinta, encendida o no. */
    const edge = smooth((ring / horn.lip - 0.5) / 0.5);
    const lit = mix(1, pull.glow * smooth(6 * pull.drop), edge);
    const shade = side > 0;
    return {
      x: -away - bend(y),
      y,
      half: mix(hair, shade ? bodyOf(lit) : 0.46, body),
      tone: mix(toneAt(frame, bend, away), shade ? shadeOf(look.tone(y), lit) : look.tone(y), body),
      alpha: inkAt(frame, away) * look.seen(y) * (shade ? 1 : smooth((ring - 0.4) / 1.6)),
      pulse: glowAt(frame, away) * (shade ? 1 : 1 - edge),
    };
  });
}

/* De ciruela claro, junto al punto, a la amatista de la pregunta. */
const toneAt = ({ run, top }: Frame, bend: Bend, away: number) =>
  mix(PALE, INK, smooth((run - bend(top) - away) / Math.min(RAMP, run / 2)));

/* Hasta dónde llega la tinta: por un lado la bocina que asoma de la fibra y,
   por el otro, el hilo que sale a buscarla. */
function inkAt({ run, horn, long, shown, pull: { reach } }: Frame, away: number) {
  const tip = horn.length * long;
  const fromFiber = tip && shown * smooth((tip - away) / (0.4 * tip));
  const fromDot = reach && smooth((away - run + (run + TIP) * smooth(reach)) / TIP);
  return Math.max(fromFiber, fromDot);
}
