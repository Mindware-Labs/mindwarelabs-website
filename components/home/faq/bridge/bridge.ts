import { Clock } from "../relief/clock";
import { itemsOf, questionOf, type Run, still } from "../state";
import { drawFiber } from "./fiber";
import { bendOf, frameOf } from "./frame";
import { type Horn, hornOf } from "./horn";
import { ordersOf, shiftOf } from "./orders";
import { Pen } from "./pen";
import { Pull, smooth } from "./pull";
import { drawHorn, drawThread } from "./thread";

/* Aire alrededor de la fibra para lo que sobresale de ella. */
const MARGIN = 24;
/* Segundos que tarda la fibra en crecer desde el título. */
const GROWTH = 1.1;

/* La fibra central y su unión con la pregunta abierta, en dos columnas. Se
   inclina hacia la pregunta señalada y, al abrirla, se estira hasta tocar su
   hilo. Solo dibuja mientras algo se mueve. */
export class Bridge {
  private readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly fiber: HTMLElement;
  private readonly pen: Pen;
  private readonly questions: HTMLElement[];
  private readonly pulls: Pull[];
  private readonly clock = new Clock((delta) => this.step(delta));
  private spots: { run: number; top: number }[] = [];
  /* Sin bocina no hay dos columnas. */
  private horn: Horn | null = null;
  private grown = 0;
  private samples = 1;
  private width = 0;
  private height = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.canvas = root.querySelector<HTMLCanvasElement>("[data-bridge]")!;
    this.fiber = root.querySelector<HTMLElement>("[data-fiber]")!;
    this.pen = new Pen(this.canvas);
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
    this.height = fiber.height;
    this.size(this.width + MARGIN, Math.ceil(fiber.height) + 2 * MARGIN);
    this.canvas.style.left = `${left - this.width - frame.left}px`;
    this.canvas.style.top = `${top - MARGIN - frame.top}px`;
    /* El hilo cae centrado en una fila de píxeles. */
    this.spots = runs.map(({ run, top: height }) => ({ run, top: (Math.floor((height - top) * density) + 0.5) / density }));

    const row = (runs[runs.length - 1].top - runs[0].top) / (runs.length - 1);
    const radius = Math.min(0.58 * (answer.left - fiber.left), 0.46 * row);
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

  private get seen() {
    return this.root.dataset.seen !== undefined || still();
  }

  private settle() {
    this.grown = Number(this.seen);
    this.pulls.forEach((pull, index) => pull.settle(ordersOf(this.questions[index])));
  }

  private step(delta: number) {
    if (this.seen) this.grown = Math.min(1, this.grown + delta / GROWTH);
    const moving = this.pulls.map((pull, index) => pull.step(ordersOf(this.questions[index]), delta));
    this.paint();
    return moving.includes(true) || (this.seen && this.grown < 1);
  }

  private paint() {
    const { horn, pen, height } = this;
    if (!horn) return;
    /* La fibra mide un píxel: su centro queda a medio. */
    pen.clear(this.samples, this.width + 0.5, MARGIN);
    const frames = this.pulls.flatMap((pull, index) => pull.idle ? [] : [
      frameOf({ ...this.spots[index], foot: height, shift: shiftOf(this.questions[index]) }, horn, pull),
    ]);
    const bend = bendOf(frames);
    drawFiber(pen, frames, bend, height, 1 - (1 - smooth(this.grown)) ** 1.5);
    for (const frame of frames) {
      drawThread(pen, frame, bend, frame.top);
      drawHorn(pen, frame, bend);
    }
  }
}
