import { warmUp } from "../../../scripts/warm-up";
import { mapOf, sample, within } from "../../faq/relief/canvas";
import { Clock } from "../../faq/relief/clock";
import { Lens } from "../../faq/relief/lens";
import { Sight } from "../../faq/relief/sight";
import { Thrift } from "../../faq/relief/thrift";
import type { Channel, Signal } from "../channel";
import { Impulses } from "./impulses";
import { Mood } from "./mood";
import { measure, type Place, same, settle, turnOf } from "./place";
import { Sculptor } from "./sculptor";
import { Weaver } from "./weaver";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Segundos entre dos impulsos mientras el servidor responde. */
const AGAIN = 1.3;
/* Un punto de la entrada en el que se usan todos los programas. */
const HALFWAY = 0.9;

/* La escultura: sigue al formulario y al puntero, y solo dibuja mientras algo
   se mueve y se ve. */
export class Scene {
  private readonly root: HTMLElement;
  private readonly channel: Channel;
  private readonly canvas = document.createElement("canvas");
  private readonly sculptor = new Sculptor(this.canvas);
  private readonly weaver: Weaver;
  private readonly mood: Mood;
  private readonly impulses = new Impulses();
  private readonly lens = new Lens();
  private readonly thrift = new Thrift();
  private readonly sight = new Sight(() => this.wake());
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly clock = new Clock((delta) => {
    /* No empieza hasta que se puede dibujar sin detener la página. */
    if (!this.sight.visible || !this.sculptor.ready) return this.sight.visible;
    const moving = this.step(delta);
    const ease = this.thrift.measure(delta, moving);
    if (moving || !ease || !this.drawn) this.paint(ease);
    return moving || ease > 0;
  });
  private place: Place | null = null;
  private done = false;
  private waited = 0;
  private drawn = false;

  /* Lanza un error sin WebGL 2. Avisa en `onLost` si se pierde o si no teje. */
  constructor(root: HTMLElement, channel: Channel, onLost: () => void) {
    this.root = root;
    this.channel = channel;
    this.mood = new Mood(channel.signal);
    this.weaver = new Weaver((fabric) => {
      this.sculptor.load(fabric);
      this.refresh();
      this.warm();
    }, onLost);
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
    this.canvas.setAttribute("aria-hidden", "true");
    this.canvas.dataset.live = "";
    root.prepend(this.canvas);
    for (const part of [root, ...root.querySelectorAll("[data-sculpture], form")]) this.size.observe(part);
    this.sight.watch(this.canvas);
  }

  follow(signal: Signal, before: Signal) {
    this.mood.follow(signal);
    if (still()) this.mood.settle();
    else if (signal.stage === "sending" && before.stage !== "sending") {
      this.waited = 0;
      this.impulses.launch("out", 1);
    } else if (signal.focus && signal.focus !== before.focus) this.impulses.launch("out", 0.75);
    else if (signal.ready.includes("company") && !before.ready.includes("company")) this.impulses.launch("back", 0.75);
    this.wake();
  }

  touch(clientX: number, clientY: number) {
    const point = this.sight.visible && !still() && within(this.canvas, clientX, clientY);
    if (!point) return;
    this.lens.touch(...point);
    this.wake();
  }

  /* Mide la página. Al completarse, y al volver, cambia de sitio. */
  fit() {
    const done = this.channel.signal.stage === "done";
    const place = measure(this.root, done);
    if (!place) return;
    /* En una columna, el formulario crece sin mover el sobre: no hay que dibujarlo. */
    if (this.place && this.done === done && same(this.place, place)) return;
    const moves = this.done !== done && this.mood.entry > 0 && !still();
    settle(this.canvas, place, moves ? this.place : null);
    this.done = done;
    this.place = place;
    this.impulses.fit(place.reach);
    this.weaver.ask(place);
    this.refresh();
  }

  dispose() {
    this.place = null;
    this.clock.stop();
    this.sight.stop();
    this.size.disconnect();
    this.weaver.stop();
    this.sculptor.dispose();
    this.canvas.remove();
  }

  /* Antes de verse, dibuja una vez el sobre a medio formar y lo borra en el mismo
     fotograma: la gráfica no se detiene después, a mitad de la entrada. */
  private warm() {
    warmUp(
      () => this.place !== null && !this.mood.entry && !this.sight.visible,
      () => this.sculptor.ready,
      () => {
        this.mood.entry = HALFWAY;
        this.paint(1);
        this.mood.entry = 0;
        this.refresh();
      },
    );
  }

  private refresh() {
    if (still()) this.mood.settle();
    this.step(0);
    this.paint();
    this.wake();
  }

  private wake() {
    if (this.sight.visible) this.clock.wake();
    else this.sculptor.rest();
  }

  private step(delta: number) {
    if (!this.place || !this.weaver.woven) return false;
    /* La entrada espera a que se vea la mitad de su hueco. */
    if (!this.mood.entry && !this.sight.seen && delta) return false;
    if (this.channel.signal.stage === "sending" && (this.waited += delta) > AGAIN) {
      this.waited = 0;
      this.impulses.launch("out", 0.8);
    }
    const moving = this.mood.step(delta);
    const beating = this.impulses.step(delta, () => { if (this.mood.now.near > 0.7) this.impulses.launch("burst", 1); });
    return this.lens.step(delta) || moving || beating || this.channel.signal.stage === "sending";
  }

  private paint(ease = 0) {
    const { place, canvas, mood: { now, entry, mark }, lens, weaver: { woven } } = this;
    if (!place || !woven || !this.sculptor.ready) return;
    sample(canvas, place, ease);
    this.drawn = true;
    const { width, height, density, center: [x, y], scale } = place;
    const samples = canvas.width / width;
    const [lean, nod] = lens.lean(x, y, width / 2);
    this.sculptor.draw({
      view: [width, height, samples, mapOf(samples, density)],
      camera: [x, y, scale, woven.gap],
      /* La marca se gira un poco: se ve su grosor. */
      turn: turnOf(lean - 0.24 * mark, nod + 0.1 * mark),
      tie: [now.near, now.links, mark, entry],
      body: [woven.reach, now.tense, now.lit, now.body],
      edge: place.edge,
      drop: place.drop,
      pulses: this.impulses.waves,
      lens: lens.at,
    });
  }
}
