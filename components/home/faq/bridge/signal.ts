import type { Frame } from "./painter";
import { CROSS, DESCEND, smooth } from "./pull";

/* El impulso del cerebro, `PULSE_FRONT` en sus sombreadores. */
export const PULSE = "rgb(153 41 219)";
/* El grano que abre la señal y los que la siguen. */
const TRAIL = 9;
const GAP = 4.5;

export function dot(pen: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

/* La señal sale del punto de la pregunta, cruza el hilo y baja por la fibra
   hasta el relieve. En la bocina la llevan los granos de la superficie. */
export function drawSignal(pen: CanvasRenderingContext2D, frame: Frame) {
  const { beat } = frame.pull;
  const down = (beat - CROSS) / DESCEND;
  if (beat < 0 || down > 1.25) return;
  pen.fillStyle = PULSE;
  if (down <= 0) cross(pen, frame);
  else descend(pen, frame, down);
}

function cross(pen: CanvasRenderingContext2D, { run, horn, fit, axis, signal }: Frame) {
  const fade = horn.fade * fit;
  const length = horn.length * fit;
  for (let i = 0; i < TRAIL; i++) {
    const away = signal + i * GAP;
    if (away > run) break;
    const tail = 1 - i / TRAIL;
    pen.globalAlpha = tail * smooth((away - fade) / (length - fade));
    dot(pen, -away, axis(away), 0.7 + 1.7 * tail);
  }
}

function descend(pen: CanvasRenderingContext2D, { top, foot, horn, pull: { glow } }: Frame, down: number) {
  const lip = top + horn.radius;
  for (let i = 0; i < TRAIL; i++) {
    const y = lip + (foot - lip) * smooth(down) - i * GAP;
    if (y < lip) break;
    const tail = 1 - i / TRAIL;
    pen.globalAlpha = tail * glow * smooth((foot - y) / 48) * smooth((1.25 - down) * 4);
    dot(pen, 0, y, 0.7 + 1.5 * tail);
  }
}
