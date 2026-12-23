import { still } from "../state";
import { Clock } from "./clock";
import { Painter } from "./painter";
import type { Figure } from "./shapes";
import { Sight } from "./sight";
import { isDrawn, leaveCopy, measure, originOf, placeIn, sameView, type Scene, sizeCanvas, within } from "./stage";
import { Surface } from "./surface";

/* El relieve de la respuesta abierta. Solo dibuja mientras algo se mueve y el
   lienzo está en pantalla. */
export class Relief {
  readonly holds = isDrawn;
  private readonly canvas = document.createElement("canvas");
  private readonly painter = new Painter(this.canvas);
  private readonly sight = new Sight(() => { this.enter(); this.wake(); });
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly clock = new Clock((delta) => {
    const moving = this.surface?.step(delta) ?? false;
    this.paint();
    return moving && this.sight.visible;
  });
  private scene: Scene | null = null;
  private surface: Surface | null = null;
  private figure!: Figure;
  /* Altura libre bajo el texto. */
  private room = 0;
  /* La figura espera a que su hueco se vea. */
  private pending = false;
  /* En este hueco ya hubo una figura: el frente le pasa por encima. */
  private formed = false;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(onLost: () => void) {
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
  }

  show(scene: Scene) {
    const { host, column } = scene.place;
    if (this.scene?.place.host !== host) this.move(host);
    this.scene = scene;
    this.pending = true;
    this.size.disconnect();
    for (const part of [host, column]) this.size.observe(part);
    this.fit();
    this.enter();
  }

  /* Si el texto que llega es más largo, el paisaje se agacha antes de que
     aparezca. Para erguirse espera a la señal. */
  bow(scene: Scene) {
    if (!this.surface || !scene.place.wide) return;
    const { figure, room } = measure(scene);
    this.surface.illustration.leave();
    if (room < this.room) this.surface.bow(figure, room);
    this.wake();
  }

  /* El paisaje crece hacia el puntero. Al pulsar, una onda sale de ese punto. */
  touch(clientX: number, clientY: number, pressed: boolean) {
    const point = this.sight.visible && !this.pending && !still() && within(this.canvas, clientX, clientY);
    if (!point || !this.surface) return;
    this.surface.touch(...point, pressed);
    this.wake();
  }

  dispose() {
    this.clock.stop();
    this.sight.stop();
    this.size.disconnect();
    this.painter.dispose();
    this.canvas.remove();
  }

  private move(host: HTMLElement) {
    if (this.surface && this.scene && !this.scene.place.wide) {
      this.finish();
      leaveCopy(this.canvas);
    }
    this.formed = placeIn(host, this.canvas);
    this.surface = null;
    this.sight.watch(this.canvas);
  }

  /* Mide el hueco. Si ha cambiado, una rejilla nueva con la misma figura. */
  fit() {
    const { view, room, figure } = measure(this.scene!);
    if (!view.width || !view.height) return;
    const kept = this.surface && sameView(view, this.surface.view) && isDrawn(this.scene!);
    if (kept && !this.pending && Math.abs(room - this.room) < 0.5) return;
    this.room = room;
    this.figure = figure;
    if (!kept) {
      sizeCanvas(this.canvas, this.scene!.place.host, view);
      this.surface = new Surface(view);
      this.painter.load(this.surface.grid.places);
    }
    if (this.pending && !this.formed) return;
    if (kept) this.surface!.fit(figure, room);
    else this.finish();
    this.wake();
  }

  private enter() {
    if (!this.pending || !this.surface || !(this.sight.seen || still())) return;
    this.pending = false;
    if (still()) this.finish();
    else this.surface.send(this.figure, this.room, originOf(this.surface.view, this.scene!.place.wide));
    this.wake();
  }

  private wake() {
    if (this.sight.visible) this.clock.wake();
  }

  /* La figura terminada, sin esperar al siguiente fotograma: al cambiar de
     medida el lienzo se borra y no debe quedar vacío. */
  private finish() {
    this.surface!.settle(this.figure, this.room);
    this.surface!.step(0);
    this.paint();
  }

  private paint() {
    if (this.surface) this.painter.draw(this.surface, this.scene!.place.wide);
  }
}
