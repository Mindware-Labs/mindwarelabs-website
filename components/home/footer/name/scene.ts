import { onThemeChange } from "@/lib/theme";
import { physical } from "../../faq/relief/canvas";
import { Clock } from "../../faq/relief/clock";
import { Sight } from "../../faq/relief/sight";
import { still } from "../../faq/state";
import { Errand } from "../../errand";
import { Engraver } from "./engraver";
import { Lamp } from "./lamp";
import { type Layout, layoutOf } from "./layout";

/* Altura de la lámpara junto al puntero, en altos de letra. */
const CLOSE = 1.7;

/* El nombre tallado. Solo se dibuja mientras la luz se mueve y se ve. */
export class Scene {
  private readonly host: HTMLElement;
  private readonly canvas = document.createElement("canvas");
  private readonly engraver = new Engraver(this.canvas);
  private readonly lamp = new Lamp();
  private readonly sight = new Sight(() => this.look());
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly errand: Errand<Layout, Float32Array>;
  private readonly clock = new Clock((delta) => {
    /* Hasta que se puede dibujar sin detener la página queda la marca de agua. */
    const moving = !this.engraver.ready || this.lamp.step(delta);
    this.paint();
    return moving && this.sight.visible;
  });
  private readonly offTheme = onThemeChange(() => { if (this.carved) this.paint(); });
  private close = 0;
  private wanted = "";
  private carved = false;
  /* Al volver al principio, la lámpara espera apagada a la próxima visita. */
  private resting = false;

  /* Lanza un error sin WebGL 2. Avisa en `onLost` si se pierde o si no talla. */
  constructor(host: HTMLElement, onLost: () => void) {
    this.host = host;
    this.errand = new Errand(
      () => new Worker(new URL("./groove.worker.ts", import.meta.url), { type: "module" }),
      (groove, layout) => this.carve(layout, groove),
      onLost,
    );
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
    this.size.observe(host);
    this.fit();
  }

  follow(clientX: number, clientY: number) {
    if (still() || this.resting || !this.carved) return;
    const { left, bottom } = this.canvas.getBoundingClientRect();
    this.lamp.follow(physical(clientX - left), physical(bottom - clientY));
    this.wake();
  }

  leave(brief: boolean) {
    this.lamp.leave(brief);
    this.wake();
  }

  snuff() {
    if (still()) return;
    this.resting = true;
    this.lamp.snuff();
    window.addEventListener("scrollend", this.stay, { once: true });
    this.wake();
  }

  dispose() {
    this.offTheme();
    window.removeEventListener("scrollend", this.stay);
    this.clock.stop();
    this.sight.stop();
    this.size.disconnect();
    this.errand.stop();
    this.engraver.dispose();
    this.canvas.remove();
    delete this.host.dataset.carved;
  }

  /* La subida se interrumpió con el nombre a la vista: vuelve a encenderse. */
  private readonly stay = () => {
    if (!this.resting || !this.sight.visible) return;
    this.resting = false;
    this.look();
  };

  private look() {
    if (this.sight.visible) this.fit();
    else if (this.resting) {
      this.resting = false;
      this.lamp.reset();
      this.paint();
    }
    if (this.sight.seen && !this.resting) this.lamp.light();
    this.wake();
  }

  private fit() {
    const layout = layoutOf(this.host);
    if (!layout || layout.key === this.wanted) return;
    this.wanted = layout.key;
    this.errand.ask(layout);
  }

  /* Con otra medida, el lienzo anterior sigue a la vista hasta este momento. */
  private carve({ width, height, words: [{ scale }], style }: Layout, groove: Float32Array) {
    Object.assign(this.canvas.style, style);
    this.engraver.carve(width, height, scale, groove);
    this.close = scale * 353 * CLOSE;
    if (still()) this.lamp.settle();
    this.paint();
    if (this.canvas.isConnected) return;
    this.host.append(this.canvas);
    this.sight.watch(this.canvas);
  }

  private wake() { if (this.sight.visible) this.clock.wake(); }

  private paint() {
    if (!this.engraver.ready) return;
    this.engraver.draw(this.lamp, this.close);
    if (this.carved) return;
    this.carved = true;
    this.host.dataset.carved = "";
  }
}
