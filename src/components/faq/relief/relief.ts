import { still } from "../state";
import { sample, within } from "./canvas";
import { Clock } from "./clock";
import { Idle } from "./idle";
import { Painter } from "./painter";
import type { Figure } from "./shapes";
import { Sight } from "./sight";
import { copyOf, isDrawn, isShown, measure, originOf, placeIn, sameView, type Scene, sizeCanvas } from "./stage";
import { Studio } from "./studio";
import { Surface } from "./surface";
import { Thrift } from "./thrift";

/* El relieve de la respuesta abierta. Solo dibuja mientras algo se mueve y el
   lienzo está en pantalla. */
export class Relief {
  readonly holds = isDrawn;
  private readonly canvas = document.createElement("canvas");
  private readonly painter = new Painter(this.canvas);
  private readonly sight = new Sight(() => { this.enter(); this.wake(); });
  private readonly size = new ResizeObserver(() => this.fit());
  private readonly clock = new Clock((delta) => {
    /* No empieza hasta que se puede dibujar sin detener la página. */
    if (!this.sight.visible || !this.painter.ready) return this.sight.visible;
    const moving = this.surface?.step(delta) ?? false;
    const ease = this.thrift.measure(delta, moving);
    if (moving || !ease || !this.drawn) this.paint(ease);
    if (!moving && !ease) this.settled();
    return moving || ease > 0;
  });
  /* Con todo quieto se adelantan las demás figuras: al pulsar ya están. */
  private readonly studio = new Studio();
  private readonly idle = new Idle((spare) => this.studio.ahead(spare));
  private readonly thrift = new Thrift();
  private scene: Scene | null = null;
  private surface: Surface | null = null;
  private figure!: Figure;
  /* Altura libre bajo el texto. */
  private room = 0;
  /* La figura espera a que su hueco se vea. */
  private pending = false;
  /* El lienzo tiene algo dibujado en este hueco. */
  private drawn = false;
  /* En una columna, la copia que quedará aquí cuando el lienzo se vaya. Se hace en
     reposo: al pulsar otra pregunta no hay que volver a dibujar esta. */
  private copy: HTMLCanvasElement | null = null;
  /* En este hueco ya hubo una figura: el frente le pasa por encima. */
  private formed = false;

  /* Lanza un error si el equipo no tiene WebGL 2. */
  constructor(onLost: () => void) {
    this.canvas.addEventListener("webglcontextlost", onLost, { once: true });
  }

  /* Con `enters`, la figura se forma al verse. Sin él, aparece terminada. */
  show(scene: Scene, enters = true) {
    const { host, column } = scene.place;
    if (this.scene?.place.host !== host) this.move(host);
    this.scene = scene;
    this.pending = enters;
    this.size.disconnect();
    for (const part of [host, column]) this.size.observe(part);
    this.fit();
    this.enter();
  }

  /* Un texto más largo agacha el paisaje antes de aparecer. Para erguirse espera a la señal. */
  bow(scene: Scene) {
    if (!this.surface || !scene.place.wide) return;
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
    this.clock.stop();
    this.idle.pause();
    this.sight.stop();
    this.size.disconnect();
    this.painter.dispose();
    this.studio.dispose();
    this.canvas.remove();
  }

  private move(host: HTMLElement) {
    if (this.surface && this.scene && !this.scene.place.wide) {
      if (!this.copy && isShown(this.scene)) {
        this.finish(true);
        this.copy = copyOf(this.canvas);
      }
      if (this.copy) this.canvas.replaceWith(this.copy);
    }
    this.formed = placeIn(host, this.canvas);
    /* La figura anterior no puede asomar en el hueco nuevo. */
    this.painter.clear();
    this.copy = this.surface = null;
    this.drawn = false;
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
      this.surface = new Surface(view, this.studio);
      this.painter.load(this.surface.grid.places);
      this.drawn = false;
    }
    this.studio.fit(view, room);
    if (this.pending && !this.formed) return this.wake();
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
    this.idle.pause();
    if (this.sight.visible) return this.clock.wake();
    this.clock.stop();
    this.studio.pauseAhead();
    this.painter.rest();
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
    if (this.surface && !this.pending && !this.scene!.place.wide) this.copy = copyOf(this.canvas);
    this.idle.start();
  }

  private paint(ease = 0) {
    if (!this.surface) return;
    this.copy = null;
    sample(this.canvas, this.surface.view, ease);
    this.painter.draw(this.surface, this.scene!.place.wide);
    this.drawn = true;
  }
}
