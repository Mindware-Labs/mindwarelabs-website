import { isDark } from "@/lib/theme";

/* Del más oscuro al más claro, con los tonos de `app/globals.css`. */
const TONES = ["--color-plum-700", "--color-plum-500", "--color-plum-450", "--color-plum-400", "--color-plum-300", "--color-plum-200"];
/* En oscuro, de lo que más se ve a lo que menos: el trazo es luz. */
const GLOWS = ["#e2c6ee", "#cc9be0", "#b783cc", "#9a68b0", "#755389", "#533c63"];
/* Pasos entre el primero y el último. */
const STEPS = 40;
/* El impulso del cerebro, `PULSE_FRONT` en sus sombreadores. */
const PULSE = { light: "#9929db", dark: "#cc75ff" };
/* Por debajo no se distingue. */
const FAINT = 0.04;

/* Un punto de un trazo: dónde está, medio ancho y tinta. `tone` va de 0, en
   sombra, a 1. `pulse` lo tiñe con la señal. */
export type Node = { x: number; y: number; half: number; tone: number; alpha: number; pulse: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const hex = (value: number) => Math.round(value).toString(16).padStart(2, "0");

/* Un lápiz que sabe poner granos y dibujar trazos que engordan y se afinan. */
export class Pen {
  private readonly ink: CanvasRenderingContext2D;
  private tones: string[] = [];
  private pulse = PULSE.light;

  constructor(canvas: HTMLCanvasElement) {
    this.ink = canvas.getContext("2d")!;
    this.dye();
  }

  /* Prepara las tintas del tema. */
  dye() {
    const { ink } = this;
    const dark = isDark();
    const style = getComputedStyle(ink.canvas);
    this.pulse = dark ? PULSE.dark : PULSE.light;
    const marks = (dark ? GLOWS : TONES.map((name) => style.getPropertyValue(name).trim())).map((tone) => {
      /* El lienzo devuelve cualquier color opaco como `#rrggbb`. */
      ink.fillStyle = tone;
      return [1, 3, 5].map((at) => parseInt(String(ink.fillStyle).slice(at, at + 2), 16));
    });
    this.tones = Array.from({ length: STEPS + 1 }, (_, step) => {
      const place = step / STEPS * (marks.length - 1);
      const from = Math.min(marks.length - 2, Math.floor(place));
      return "#" + marks[from].map((value, part) => hex(value + (marks[from + 1][part] - value) * (place - from))).join("");
    });
  }

  /* Borra y deja el origen en ese punto, en píxeles CSS. */
  clear(samples: number, left: number, top: number) {
    const { ink } = this;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, ink.canvas.width, ink.canvas.height);
    ink.setTransform(samples, 0, 0, samples, left * samples, top * samples);
  }

  grain({ x, y, half, tone, alpha, pulse }: Node) {
    if (alpha < 0.01) return;
    const { ink } = this;
    ink.beginPath();
    ink.arc(x, y, half, 0, 2 * Math.PI);
    ink.fillStyle = this.tint(tone, alpha);
    ink.fill();
    if (pulse < FAINT) return;
    ink.fillStyle = this.pulse + hex(255 * clamp(pulse * (0.4 + alpha)));
    ink.fill();
  }

  /* Un trazo continuo. La tinta cambia a lo largo de `x` o de `y`, así que los
     nodos avanzan siempre en ese sentido. */
  stroke(nodes: readonly Node[], along: "x" | "y") {
    if (nodes.length < 2) return;
    this.wash(nodes, along, 0, ({ tone, alpha }) => this.tint(tone, alpha));
    if (nodes.some(({ pulse }) => pulse >= FAINT)) this.wash(nodes, along, 0.8, ({ alpha, pulse }) => this.pulse + hex(255 * clamp(pulse * alpha)));
  }

  private tint(tone: number, alpha: number) {
    return this.tones[Math.round(clamp(tone) * STEPS)] + hex(255 * clamp(alpha));
  }

  private wash(nodes: readonly Node[], along: "x" | "y", swell: number, colorOf: (node: Node) => string) {
    const { ink } = this;
    const from = nodes[0][along];
    const to = nodes[nodes.length - 1][along];
    if (from === to) return;
    const wash = along === "x" ? ink.createLinearGradient(from, 0, to, 0) : ink.createLinearGradient(0, from, 0, to);
    for (const node of nodes) wash.addColorStop(clamp((node[along] - from) / (to - from)), colorOf(node));
    this.outline(nodes, swell);
    ink.fillStyle = wash;
    ink.fill();
  }

  /* Va por un lado del trazo y vuelve por el otro. La señal lo hincha. */
  private outline(nodes: readonly Node[], swell: number) {
    const { ink } = this;
    const last = nodes.length - 1;
    ink.beginPath();
    for (const side of [1, -1]) {
      for (let step = 0; step <= last; step++) {
        const index = side > 0 ? step : last - step;
        const { x, y, half, pulse } = nodes[index];
        const before = nodes[Math.max(0, index - 1)];
        const after = nodes[Math.min(last, index + 1)];
        const across = after.x - before.x;
        const down = after.y - before.y;
        const reach = side * half * (1 + swell * pulse) / (Math.hypot(across, down) || 1);
        ink.lineTo(x - down * reach, y + across * reach);
      }
    }
    ink.closePath();
  }
}
