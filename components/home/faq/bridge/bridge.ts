import { Clock } from "../relief/clock";
import { itemsOf, questionOf, type Run, still } from "../state";
import { type Horn, hornOf } from "./horn";
import { Painter, type Span } from "./painter";
import { type Orders, Pull } from "./pull";

/* Aire alrededor de la fibra para el rebote y las bocinas de los extremos. */
const MARGIN = 24;

const seconds = (time: string) => (parseFloat(time) || 0) / (time.trim().endsWith("ms") ? 1000 : 1);

/* Las hojas de estilo deciden y aquí se obedece, como hace el signo. */
function ordersOf(question: HTMLElement): Orders {
  const style = getComputedStyle(question);
  const read = (name: string) => style.getPropertyValue(name);
  return {
    near: Number(read("--near")) > 0,
    out: Number(read("--out")) > 0,
    shots: Number(read("--shots")),
    wait: seconds(read("--wait")),
  };
}

/* La unión entre la pregunta abierta y su respuesta, en dos columnas. La fibra
   se inclina hacia la pregunta señalada y, al abrirla, se estira hasta tocar
   su hilo. Solo dibuja mientras algo se mueve. */
export class Bridge {
  private readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly fiber: HTMLElement;
  private readonly painter: Painter;
  private readonly questions: HTMLElement[];
  private readonly pulls: Pull[];
  private readonly clock = new Clock((delta) => this.step(delta));
  private spans: Span[] = [];
  /* Sin bocina no hay dos columnas. */
  private horn: Horn | null = null;
  private samples = 1;
  private width = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.canvas = root.querySelector<HTMLCanvasElement>("[data-bridge]")!;
    this.fiber = root.querySelector<HTMLElement>("[data-fiber]")!;
    this.painter = new Painter(this.canvas);
    this.questions = itemsOf(root).map(questionOf);
    this.pulls = this.questions.map(() => new Pull());
  }

  /* Algo cambió: otra pregunta abierta, señalada o enfocada. */
  wake() {
    if (!this.horn) return;
    if (!still()) return this.clock.wake();
    this.settle();
    this.paint();
  }

  /* Ajusta el lienzo a la fibra y a la pregunta más corta, en píxeles físicos. */
  fit(runs: Run[]) {
    const fiber = this.fiber.getBoundingClientRect();
    if (!fiber.height) {
      this.clock.stop();
      this.horn = null;
      return;
    }
    const frame = this.root.getBoundingClientRect();
    const answer = this.root.querySelector("[data-answer]")!.getBoundingClientRect();
    const density = window.devicePixelRatio;
    const snap = (value: number, scroll: number) => Math.round((value + scroll) * density) / density - scroll;
    const left = snap(fiber.left, window.scrollX);
    const top = snap(fiber.top, window.scrollY);

    this.samples = Math.min(density, 2);
    this.width = Math.ceil(Math.max(...runs.map(({ run }) => run))) + MARGIN;
    this.size(this.width + MARGIN, Math.ceil(fiber.height) + 2 * MARGIN);
    this.canvas.style.left = `${left - this.width - frame.left}px`;
    this.canvas.style.top = `${top - MARGIN - frame.top}px`;
    /* El hilo cae centrado en una fila de píxeles. */
    this.spans = runs.map(({ run, top: height }) => ({
      run,
      top: (Math.floor((height - top) * density) + 0.5) / density,
      foot: fiber.height,
    }));

    const radius = Math.min(0.58 * (answer.left - fiber.left), 0.46 * fiber.height / runs.length);
    const first = !this.horn;
    if (this.horn?.radius !== radius) this.horn = hornOf(radius);
    if (first || still()) this.settle();
    this.paint();
  }

  dispose() {
    this.clock.stop();
  }

  private size(width: number, height: number) {
    const { canvas, samples } = this;
    const [across, down] = [width, height].map((side) => Math.round(side * samples));
    if (canvas.width !== across) canvas.width = across;
    if (canvas.height !== down) canvas.height = down;
    canvas.style.width = `${across / samples}px`;
    canvas.style.height = `${down / samples}px`;
  }

  private settle() {
    this.pulls.forEach((pull, index) => pull.settle(ordersOf(this.questions[index])));
  }

  private step(delta: number) {
    const moving = this.pulls.map((pull, index) => pull.step(ordersOf(this.questions[index]), delta));
    this.paint();
    return moving.includes(true);
  }

  private paint() {
    const { horn, painter, pulls, spans } = this;
    if (!horn) return;
    /* La fibra mide un píxel: su centro queda a medio. */
    painter.clear(this.samples, this.width + 0.5, MARGIN);
    pulls.forEach((pull, index) => { if (!pull.idle) painter.draw(spans[index], horn, pull); });
  }
}
