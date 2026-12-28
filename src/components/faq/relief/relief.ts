import { warmUp } from "../../../scripts/warm-up";
import { still } from "../state";
import { Berth } from "./berth";
import { sample, within } from "./canvas";
import { Clock } from "./clock";
import { Idle } from "./idle";
import type { Grid } from "./grid";
import { Painter } from "./painter";
import type { Figure } from "./shapes";
import { Sight } from "./sight";
import { isDrawn, measure, originOf, sameView, type Scene, sizeCanvas } from "./stage";
import { Studio } from "./studio";
import { Surface } from "./surface";
import { Thrift } from "./thrift";
import { warm } from "./warm";

/* El relieve de la respuesta abierta. Solo dibuja mientras algo se mueve y el
   lienzo está en pantalla. */
export class Relief {
  private readonly berth = new Berth();
  private readonly canvas = this.berth.canvas;
  private readonly painter = new Painter(this.canvas);
  private readonly sight = new Sight(() => { this.enter(); this.wake(); });
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly clock = new Clock((delta) => {
    /* No empieza hasta que se puede dibujar sin detener la página. */
    if (!this.sight.visible || !this.painter.ready) return this.sight.visible;
    const moving = this.surface?.step(delta) ?? false;
    const ease = this.thrift.measure(delta, moving);
    if (moving || !ease || !this.berth.drawn) this.paint(ease);
    if (!moving && !ease) this.settled();
    return moving || ease > 0;
  });
  /* Con todo quieto se adelantan las demás figuras: al pulsar ya están. */
  private readonly studio = new Studio();
  private readonly idle = new Idle((spare) => this.studio.ahead(spare));
  private readonly thrift = new Thrift();
  private scene: Scene | null = null;
  private surface: Surface | null = null;
  /* En una columna, todos los huecos miden lo mismo y comparten la rejilla. */
  private grid: Grid | null = null;
  private figure!: Figure;
  /* Altura libre bajo el texto. */
  private room = 0;
  /* La figura espera a que su hueco se vea. */
  private pending = false;
  /* Todo está listo, pero aún no la han llamado. */
  private waiting = false;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(onLost: () => void) {
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
  }

  /* Si ese hueco ya tiene su figura. La que aún no han llamado no cuenta. */
  holds(scene: Scene) {
    return isDrawn(scene) && !(this.waiting && this.scene?.place.host === scene.place.host);
  }

  /* La primera figura se deja lista antes de que se vea su hueco. */
  prepare(scene: Scene) {
    this.show(scene, true, true);
    if (this.surface) this.studio.prepare(scene.key);
    this.warm();
  }

  /* Con `enters`, la figura se forma al verse. Sin él, aparece terminada. */
  show(scene: Scene, enters = true, waiting = false) {
    const { host, column } = scene.place;
    if (this.scene?.place.host !== host) this.move(host);
    this.scene = scene;
    this.pending = enters;
    this.waiting = waiting;
    this.size.disconnect();
    for (const part of [host, column]) this.size.observe(part);
    this.fit();
    this.enter();
  }

  /* Mientras llega la señal se construyen los cuerpos. En dos columnas, un texto más largo
     agacha el paisaje antes de aparecer. Para erguirse espera a la señal. */
  bow(scene: Scene) {
    if (!this.surface) return;
    if (!scene.place.wide) return this.studio.prepare(scene.key);
    const { room, figure } = measure(scene);
    this.surface.illustration.leave();
    this.surface.illustration.prepare(figure.key, room);
    if (room < this.room) this.surface.bow(room);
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
    this.waiting = false;
    this.clock.stop();
    this.idle.pause();
    this.sight.stop();
    this.size.disconnect();
    this.painter.dispose();
    this.studio.dispose();
    this.canvas.remove();
  }

  private move(host: HTMLElement) {
    this.berth.move(host, this.surface && this.scene, () => this.finish(true));
    this.surface = null;
    this.sight.watch(this.canvas);
  }

  /* Mide el hueco. Si ha cambiado, una rejilla nueva con la misma figura. */
  fit() {
    const { view, room, figure } = measure(this.scene!);
    if (!view.width || !view.height) return;
    const kept = this.surface && sameView(view, this.surface.view) && isDrawn(this.scene!);
    if (kept && !this.pending && Math.abs(room - this.room) < 0.5) return;
    [this.room, this.figure] = [room, figure];
    if (!kept) {
      sizeCanvas(this.canvas, this.scene!.place.host, view);
      const grid = this.grid && sameView(view, this.grid.view) ? this.grid : undefined;
      this.surface = new Surface(view, this.studio, grid);
      this.grid = this.surface.grid;
      if (!grid) this.painter.load(this.grid.places);
      this.berth.drawn = false;
    }
    this.studio.fit(view, room);
    if (this.pending && !this.berth.formed) return this.wake();
    if (kept) this.surface!.fit(figure, room);
    else this.finish();
    this.wake();
  }

  private enter() {
    if (!this.pending || this.waiting || !this.surface || !(this.sight.seen || still())) return;
    this.pending = false;
    if (still()) this.finish();
    else this.surface.send(this.figure, this.room, originOf(this.surface.view, this.scene!.place.wide));
    this.wake();
  }

  private wake() {
    this.idle.pause();
    if (this.sight.visible) return this.clock.wake();
    this.clock.stop();
    /* Recién cambiado de hueco no se sabe si se ve: soltar la memoria obligaría a
       pedirla otra vez en el fotograma siguiente. */
    if (!this.sight.known) return;
    this.studio.pauseAhead();
    this.painter.rest();
  }

  private warm() {
    warmUp(
      () => this.waiting && !this.berth.drawn && this.surface !== null,
      () => this.painter.ready && this.studio.has(this.scene!.key),
      () => {
        warm(this.painter, this.canvas, this.studio, this.surface!, this.figure, this.room, this.scene!.place.wide);
        if (!this.sight.visible) this.painter.rest();
      },
    );
  }

  /* La figura terminada, sin esperar: al cambiar de medida, el lienzo se borra. Si
     aún se compila, la dibuja el reloj. Una copia no puede esperar. */
  private finish(now = false) {
    this.surface!.settle(this.figure, this.room);
    this.surface!.step(0);
    if (now || this.painter.ready) this.paint();
  }

  /* Todo quieto y a resolución completa. */
  private settled() {
    if (this.surface && !this.pending && !this.scene!.place.wide) this.berth.keep();
    this.idle.start();
  }

  private paint(ease = 0) {
    if (!this.surface) return;
    sample(this.canvas, this.surface.view, ease);
    this.painter.draw(this.surface, this.scene!.place.wide);
    this.berth.show();
  }
}
