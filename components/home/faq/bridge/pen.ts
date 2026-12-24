/* Del más oscuro al más claro, con los tonos de `app/globals.css`. */
const TONES = ["--color-plum-700", "--color-plum-500", "--color-plum-450", "--color-plum-400", "--color-plum-300"];
/* El impulso del cerebro, `PULSE_FRONT` en sus sombreadores. */
const PULSE = "rgb(153 41 219)";

/* Un lápiz que solo sabe poner granos. */
export class Pen {
  private readonly ink: CanvasRenderingContext2D;
  private readonly tones: string[];

  constructor(canvas: HTMLCanvasElement) {
    this.ink = canvas.getContext("2d")!;
    const style = getComputedStyle(canvas);
    this.tones = TONES.map((name) => style.getPropertyValue(name).trim());
  }

  /* Borra y deja el origen en ese punto, en píxeles CSS. */
  clear(samples: number, left: number, top: number) {
    const { ink } = this;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, ink.canvas.width, ink.canvas.height);
    ink.setTransform(samples, 0, 0, samples, left * samples, top * samples);
  }

  /* `tone` va de 0, en sombra, a 1. `pulse` lo tiñe con la señal. */
  grain(x: number, y: number, radius: number, tone: number, alpha: number, pulse: number) {
    if (alpha < 0.01) return;
    const { ink, tones } = this;
    ink.beginPath();
    ink.arc(x, y, radius, 0, 2 * Math.PI);
    ink.globalAlpha = alpha;
    ink.fillStyle = tones[Math.min(tones.length - 1, Math.max(0, Math.floor(tone * tones.length)))];
    ink.fill();
    if (pulse < 0.04) return;
    ink.globalAlpha = Math.min(1, pulse * (0.4 + alpha));
    ink.fillStyle = PULSE;
    ink.fill();
  }
}
