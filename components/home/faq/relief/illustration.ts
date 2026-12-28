import type { FaqKey } from "@/lib/faq";
import type { View } from "./camera";
import { Stipple } from "./figures/stipple";
import { Floors } from "./floors";
import { Lens } from "./lens";
import { LAND, ramp } from "./shapes";
import { Studio } from "./studio";

/* Segundos que dura la escena, lo que tardan los granos en formarla y lo que
   tardan en volver al relieve, menos que la señal de la pregunta. */
const END = 3.3;
const FORM = 1.1;
const LEAVE = 0.4;

/* Lo que comparten todos los cuerpos de un fotograma. */
export type Frame = {
  /* Centro, altura, píxeles por unidad de dibujo y separación entre granos. */
  camera: readonly [center: number, up: number, scale: number, gap: number];
  /* El puntero y su fuerza. */
  lens: readonly [x: number, y: number, force: number];
  /* Altura del hueco bajo el texto. */
  room: number;
};

/* La figura que se eleva sobre el paisaje. Lleva el tiempo de la escena y
   coloca sus cuerpos. */
export class Illustration {
  readonly pen = new Stipple();
  readonly floors: Floors;
  readonly studio: Studio;
  /* De 0, en el suelo, a 1, formada. */
  phase = 0;
  frame: Frame = { camera: [0, 0, 1, 1], lens: [0, 0, 0], room: 0 };
  private readonly view: View;
  private readonly lens = new Lens();
  private scene?: FaqKey;
  private seconds = END;
  private leaving = false;

  constructor(view: View, studio = new Studio()) {
    this.view = view;
    this.studio = studio;
    this.floors = new Floors(view.width);
  }

  show(key: FaqKey, still: boolean, room: number) {
    this.scene = key;
    this.seconds = still ? END : 0;
    this.phase = still ? 1 : 0;
    this.leaving = false;
    this.lens.rest();
    if (!still) this.prepare(key, room);
  }

  leave() {
    this.leaving = true;
  }

  /* Mientras la señal llega se construye la escena que viene. */
  prepare(key: FaqKey, room: number) {
    this.studio.fit(this.view, room);
    this.studio.prepare(key);
  }

  touch(left: number, up: number) {
    this.lens.touch(left, up);
  }

  /* Devuelve `true` mientras algo se mueva. */
  step(delta: number, room: number) {
    this.pen.strokes = [];
    const working = this.studio.work();
    if (!this.scene) return working;
    /* Una escena que empieza espera a tener todos sus cuerpos. */
    if (working && !this.phase) return true;
    this.seconds = Math.min(END, this.seconds + delta);
    this.phase = this.leaving ? Math.max(0, this.phase - delta / LEAVE) : Math.min(1, this.phase + delta / FORM);
    const looking = this.lens.step(delta);
    if (this.phase > 0) this.draw(this.scene, room);
    return working || (this.leaving ? this.phase > 0 : this.seconds < END || looking);
  }

  private draw(key: FaqKey, room: number) {
    const { pen, lens, studio, view: { half, center } } = this;
    studio.fit(this.view, room);
    const { pose, draw } = studio.sceneOf(key);
    const { scale, gap } = studio;
    const up = room * LAND + 57 * scale;
    const [lean, nod] = lens.lean(center, up, half);
    const turn = 0.3 * (1 - ramp(0, 2, this.seconds));
    this.frame = { camera: [center, up, scale, gap], lens: lens.at, room };
    pen.begin({ yaw: pose.yaw - turn + lean, pitch: pose.pitch + nod });
    draw(pen, this.seconds);
  }
}
