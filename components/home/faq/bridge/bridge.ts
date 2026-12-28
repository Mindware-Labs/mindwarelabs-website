import { Clock } from "../relief/clock";
import { itemsOf, questionOf, type Run, still } from "../state";
import { drawFiber, lookOf } from "./fiber";
import { bendOf, frameOf } from "./frame";
import { type Grid, gridOf } from "./grid";
import { type Horn, hornOf } from "./horn";
import { drawMesh } from "./mesh";
import { ordersOf, shiftOf } from "./orders";
import { Pen } from "./pen";
import { middleOf, placeAlong, wholeOf } from "./place";
import { Pull, smooth } from "./pull";
import { drawDot, drawLip, drawThread } from "./thread";

/* Segundos que tarda la fibra en crecer desde el título. */
const GROWTH = 1.1;
/* Radio del punto de una pregunta abierta, para un cuerpo de letra de 1. Un 30 %
   mayor que el de la letra: más grande, toca el gancho y se lee «2». */
const DOT = 0.0865;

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
  private spots: { run: number; top: number; dot: number }[] = [];
  /* Sin bocina no hay dos columnas. */
  private horn: Horn | null = null;
  private grown = 0;
  private grid: Grid = gridOf(1);
  /* El origen del dibujo dentro del lienzo y el alto de la fibra. */
  private origin = { x: 0, y: 0 };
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
    const { top, aside, ...origin } = placeAlong(this.canvas, fiber, frame, Math.max(...runs.map(({ run }) => run)));
    this.origin = origin;
    this.height = fiber.height;
    this.grid = gridOf(window.devicePixelRatio);
    /* El hilo y el punto van centrados en una fila de píxeles. */
    this.spots = runs.map(({ run, top: dot, size }) => ({ run: run + aside, top: middleOf(dot - top), dot: DOT * size }));

    const row = (runs[runs.length - 1].top - runs[0].top) / (runs.length - 1);
    const radius = Math.min(0.58 * (answer.left - fiber.left), 0.46 * row);
    const first = !this.horn;
    if (this.horn?.radius !== radius) this.horn = hornOf(radius);
    if (first || still()) this.settle();
    this.paint();
  }

  /* Otro tema, otras tintas. */
  dye() {
    this.pen.dye();
    this.paint();
  }

  dispose() {
    this.clock.stop();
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

  /* El punto se dibuja donde esté el texto, que se acerca al señalarlo. */
  private frame(index: number, horn: Horn, pull: Pull) {
    const { run, ...spot } = this.spots[index];
    return frameOf({ ...spot, run: wholeOf(run - shiftOf(this.questions[index])), foot: this.height }, horn, pull);
  }

  private paint() {
    const { canvas, grid, horn, origin, pen, height } = this;
    if (!horn) return;
    pen.clear(canvas.width / parseFloat(canvas.style.width), origin.x, origin.y);
    const frames = this.pulls.flatMap((pull, index) => pull.idle ? [] : [this.frame(index, horn, pull)]);
    const bend = bendOf(frames);
    const look = lookOf(height, 1 - (1 - smooth(this.grown)) ** 1.5);
    drawFiber(pen, frames, bend, height, look);
    for (const frame of frames) {
      drawMesh(pen, frame, bend, grid);
      drawLip(pen, frame, bend, look, grid);
      drawThread(pen, frame, bend, look, grid);
      drawDot(pen, frame, bend);
    }
  }
}
