import type { Horn } from "./horn";
import { CROSS, type Pull, smooth } from "./pull";
import { dot, drawSignal, PULSE } from "./signal";

/* Del más oscuro al más claro, con los tonos de `app/globals.css`. */
const TONES = ["--color-plum-700", "--color-plum-500", "--color-plum-450", "--color-plum-400", "--color-plum-300"];
/* Grosor del hilo y del tramo encendido. */
const WIDTH = 1.5;

/* La unión de una pregunta, con el origen en lo alto de la fibra: distancia
   hasta su punto, altura y dónde está el pie. */
export type Span = { run: number; top: number; foot: number };

export type Frame = Span & {
  horn: Horn;
  pull: Pull;
  /* Cuánto se acorta la bocina si la pregunta termina cerca de la fibra. */
  fit: number;
  /* Altura del eje a esa distancia de la fibra. El hilo puede temblar. */
  axis: (away: number) => number;
  /* Lo que le falta a la señal para llegar a la fibra. */
  signal: number;
};

export class Painter {
  private readonly pen: CanvasRenderingContext2D;
  private readonly tones: string[];

  constructor(canvas: HTMLCanvasElement) {
    this.pen = canvas.getContext("2d")!;
    const style = getComputedStyle(canvas);
    this.tones = TONES.map((name) => style.getPropertyValue(name).trim());
  }

  /* Deja el origen en lo alto de la fibra, en píxeles CSS. */
  clear(samples: number, left: number, top: number) {
    const { pen } = this;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.setTransform(samples, 0, 0, samples, left * samples, top * samples);
  }

  draw(span: Span, horn: Horn, pull: Pull) {
    const { run, top } = span;
    const shake = shakeAt(pull.beat) * pull.reach;
    const frame: Frame = {
      ...span,
      horn,
      pull,
      fit: Math.min(1, 0.9 * run / horn.length),
      axis: (away) => top + shake * Math.sin(Math.PI * Math.min(1, Math.abs(away) / run)),
      signal: run * (1 - smooth(pull.beat / CROSS)),
    };
    this.descent(frame);
    this.thread(frame);
    this.horn(frame);
    drawSignal(this.pen, frame);
    this.pen.globalAlpha = 1;
  }

  /* Del punto de la pregunta hacia la fibra. Dentro de la bocina se disuelve. */
  private thread({ run, horn, fit, axis, pull: { reach } }: Frame) {
    if (!reach) return;
    const { pen, tones } = this;
    const fade = horn.fade * fit;
    const end = run + (fade - run) * smooth(reach);
    const ink = pen.createLinearGradient(-horn.length * fit, 0, -fade, 0);
    ink.addColorStop(0, tones[1]);
    ink.addColorStop(1, `${tones[1]}00`);
    pen.globalAlpha = 1;
    pen.strokeStyle = ink;
    pen.lineWidth = WIDTH;
    pen.beginPath();
    for (let step = 0; step <= 24; step++) {
      const away = run + (end - run) * step / 24;
      pen.lineTo(-away, axis(away));
    }
    pen.stroke();
    pen.fillStyle = tones[1];
    dot(pen, -run, axis(run), 2.2 * smooth(reach * 3));
  }

  private horn({ horn: { grains }, fit, axis, signal, pull: { stretch, beat } }: Frame) {
    const shown = smooth(Math.abs(stretch) * 1.9);
    if (!shown) return;
    const { pen, tones } = this;
    /* Lo que cede poco también se estrecha. */
    const girth = 0.55 + 0.45 * Math.min(1, Math.abs(stretch));
    const lit = beat < 0 ? 0 : smooth((CROSS + 0.2 - beat) / 0.2);
    for (let at = 0; at < grains.length; at += 5) {
      /* Encogida, se queda con menos anillos para no volverse una mancha. */
      const rank = grains[at + 4];
      const room = rank ? smooth((Math.abs(stretch) * fit - 0.24 * rank) / 0.3) : 1;
      if (!room) continue;
      const away = grains[at] * fit * stretch;
      const y = axis(away) + grains[at + 1] * girth;
      const tone = grains[at + 3];
      const pulse = lit * Math.exp(-(((away - signal) / 20) ** 2));
      const radius = grains[at + 2] * (1 + 0.55 * pulse);
      pen.globalAlpha = shown * room * (1 - 0.34 * tone);
      pen.fillStyle = tones[Math.min(tones.length - 1, Math.floor(tone * tones.length))];
      dot(pen, -away, y, radius);
      if (pulse < 0.04) continue;
      pen.globalAlpha = shown * pulse;
      pen.fillStyle = PULSE;
      dot(pen, -away, y, radius);
    }
  }

  /* El labio inferior de la bocina sigue por la fibra, encendido, hasta el pie. */
  private descent({ top, foot, horn, pull: { drop, glow } }: Frame) {
    const lip = top + horn.radius * 0.8;
    if (!drop || !glow || foot <= lip) return;
    const { pen, tones } = this;
    const ink = pen.createLinearGradient(0, lip, 0, foot);
    ink.addColorStop(0, `${tones[1]}00`);
    ink.addColorStop(Math.min(0.3, 18 / (foot - lip)), tones[1]);
    ink.addColorStop(0.6, tones[2]);
    ink.addColorStop(1, `${tones[2]}00`);
    pen.globalAlpha = glow;
    pen.fillStyle = ink;
    pen.fillRect(-WIDTH / 2, lip, WIDTH, (foot - lip) * smooth(drop));
  }
}

/* El hilo tiembla como una cuerda cuando la señal toca la fibra. */
function shakeAt(beat: number) {
  const time = beat - CROSS * 0.8;
  return time > 0 ? 2.6 * Math.sin(16 * Math.PI * time) * Math.exp(-time / 0.13) : 0;
}
