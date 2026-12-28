import { isDark } from "@/lib/theme";
import type { View } from "./camera";
import { Grid } from "./grid";
import { Illustration } from "./illustration";
import { light } from "./light";
import { Membrane } from "./membrane";
import { type Figure, LAND, PEAK } from "./shapes";
import type { Studio } from "./studio";

/* El fallo: dónde se corrige y cuántos segundos se ve. */
const FAULT = [0, 0.42] as const;
const REPAIR = 1.35;
/* Segundos que se mueve sola una figura viva. */
const LIFE = 4.5;
/* Distancia máxima al puntero, en píxeles, para que un grano responda. */
const NEAR = 40;
/* Se agacha deprisa para dejar sitio y se yergue con calma. Por segundo. */
const DUCK = 10;
const RISE = 5;

/* El relieve de un hueco concreto: granos, muelles y luz. No sabe de pantalla
   ni de tarjeta gráfica. */
export class Surface {
  readonly view: View;
  readonly grid: Grid;
  readonly looks: Uint8Array;
  private readonly membrane: Membrane;
  readonly illustration: Illustration;
  private figure?: Figure;
  /* Altura libre bajo el texto y cuánto se agacha el paisaje para caber en
     ella: lo que se ve ahora y lo que debe verse al terminar. */
  roof = 0;
  bent = 1;
  private room = 0;
  private bend = 1;
  private fault = 0;
  private pointer: readonly [left: number, up: number] | null = null;

  constructor(view: View, studio?: Studio) {
    this.view = view;
    this.grid = new Grid(view);
    this.illustration = new Illustration(view, studio);
    this.membrane = new Membrane(this.grid);
    this.looks = new Uint8Array(this.grid.count * 4);
  }

  get heights() {
    return this.membrane.heights;
  }

  /* La figura, ya formada. */
  settle(figure: Figure, room: number) {
    this.fit(figure, room);
    this.bent = this.bend;
    this.roof = room;
    this.fault = 0;
    this.pointer = null;
    this.membrane.settle(figure.shape);
    this.illustration.show(figure.key, true, room);
  }

  /* La figura llega con un frente que sale de `origin`. */
  send(figure: Figure, room: number, origin: readonly [x: number, z: number]) {
    this.fit(figure, room);
    this.illustration.show(figure.key, false, room);
    this.fault = figure.before ? REPAIR : 0;
    this.membrane.send(figure.before ?? figure.shape, origin, figure.alive ? LIFE : 0);
  }

  fit(figure: Figure, room: number) {
    this.bow(room);
    this.figure = figure;
  }

  /* Hace sitio para una figura que aún no ha llegado. */
  bow(room: number) {
    const { count, places } = this.grid;
    let top = 1;
    for (let i = 0; i < count; i++) top = Math.max(top, places[i * 4 + 1] + PEAK * places[i * 4 + 2]);
    this.bend = Math.min(1, Math.max(0.12, room * LAND / top));
    this.room = room;
    /* La primera nace ya a su altura. */
    if (this.roof) return;
    this.roof = room;
    this.bent = this.bend;
  }

  /* El puntero, desde la esquina inferior izquierda. */
  touch(left: number, up: number, pressed: boolean) {
    this.pointer = [left, up];
    this.illustration.touch(left, up);
    if (this.figure?.alive) this.membrane.stir(LIFE / 2);
    const index = pressed ? this.nearest(left, up) : -1;
    if (index >= 0) this.membrane.touch(index);
  }

  /* Devuelve `true` mientras algo se mueva. */
  step(delta: number) {
    if (this.pointer) {
      const index = this.nearest(...this.pointer);
      if (index >= 0) this.membrane.brush(index, delta);
      this.pointer = null;
    }
    if (this.figure && this.fault > 0) {
      this.fault -= delta;
      if (this.fault <= 0) this.membrane.send(this.figure.shape, FAULT);
    }
    const ease = 1 - Math.exp((this.bend < this.bent ? -DUCK : -RISE) * delta);
    this.bent += (this.bend - this.bent) * ease;
    this.roof += (this.room - this.roof) * ease;
    const drawing = this.illustration.step(delta, Math.min(this.roof, this.view.height));
    const moving = this.membrane.step(delta);
    light(this.grid, this.membrane, this.looks, this.illustration.phase, isDark());
    if (this.illustration.phase < 1) this.illustration.floors.read((left, far) => this.floor(left, far));
    return drawing || moving || this.fault > 0 || Math.abs(this.bend - this.bent) > 0.001 || Math.abs(this.room - this.roof) > 0.5;
  }

  /* Altura del paisaje en ese punto, en píxeles. */
  private floor(left: number, far: number) {
    const i = this.grid.at(left, far);
    return (this.grid.places[i * 4 + 1] + this.heights[i] * this.grid.places[i * 4 + 2]) * this.bent;
  }

  /* El grano visible más cercano, o -1. */
  private nearest(left: number, up: number) {
    const { count, places } = this.grid;
    let best = NEAR ** 2;
    let found = -1;
    for (let i = 0; i < count; i++) {
      if (!this.looks[i * 4 + 1]) continue;
      const height = (places[i * 4 + 1] + this.heights[i] * places[i * 4 + 2]) * this.bent;
      const away = (places[i * 4] - left) ** 2 + (height - up) ** 2;
      if (away < best) {
        best = away;
        found = i;
      }
    }
    return found;
  }
}
