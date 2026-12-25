import { physical } from "../../faq/relief/canvas";
import { Clock } from "../../faq/relief/clock";
import { Sight } from "../../faq/relief/sight";
import { still } from "../../faq/state";
import { Engraver } from "./engraver";
import type { Placed } from "./groove";
import { Lamp } from "./lamp";
import { labs, mindware } from "./letters";

/* Aire alrededor de las letras, en píxeles CSS, para que ningún borde se corte. */
const AIR = 2;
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
  private readonly clock = new Clock((delta) => {
    const moving = this.lamp.step(delta);
    this.paint();
    return moving && this.sight.visible;
  });
  private close = 0;
  private carved = "";
  /* Al volver al principio, la lámpara espera apagada a la próxima visita. */
  private resting = false;

  /* Lanza un error sin WebGL 2. Avisa en `onLost` si se pierde. */
  constructor(host: HTMLElement, onLost: () => void) {
    this.host = host;
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
    host.append(this.canvas);
    this.size.observe(host);
    this.fit();
    host.dataset.carved = "";
    this.sight.watch(this.canvas);
  }

  follow(clientX: number, clientY: number) {
    if (still() || this.resting) return;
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
    window.removeEventListener("scrollend", this.stay);
    this.clock.stop();
    this.sight.stop();
    this.size.disconnect();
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

  /* El lienzo cae en la rejilla de la pantalla: un píxel suyo es uno físico. */
  private fit() {
    const density = window.devicePixelRatio;
    const box = this.host.getBoundingClientRect();
    if (!box.width) return;
    const start = (side: number, scroll: number) => Math.floor((side + scroll - AIR) * density) / density - scroll;
    const [left, top] = [start(box.left, window.scrollX), start(box.top, window.scrollY)];
    const width = physical(box.right + AIR - left);
    const height = physical(box.bottom + AIR - top);
    Object.assign(this.canvas.style, {
      transform: `translate(${left - box.left}px, ${top - box.top}px)`,
      width: `${width / density}px`,
      height: `${height / density}px`,
    });
    const words = [...this.host.querySelectorAll("svg")].map((drawing, index): Placed => {
      const at = drawing.getBoundingClientRect();
      const word = [mindware, labs][index];
      return { word, x: (at.left - left) * density, y: (at.top - top) * density, scale: (at.width * density) / word.width };
    });
    /* La sección anterior puede haber crecido una fracción de píxel. */
    const key = [width, height, ...words.flatMap(({ x, y, scale }) => [x, y, scale * 100])].map(Math.round).join();
    if (key === this.carved) return;
    this.carved = key;
    this.engraver.carve(width, height, words);
    this.close = words[0].scale * 353 * CLOSE;
    if (still()) this.lamp.settle();
    this.paint();
  }

  private wake() { if (this.sight.visible) this.clock.wake(); }

  private paint() { this.engraver.draw(this.lamp, this.close); }
}
