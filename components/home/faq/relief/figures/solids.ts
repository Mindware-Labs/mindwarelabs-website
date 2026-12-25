import { ball } from "./ball";
import { type Cloud, half, STRIDE } from "./cloud";
import { halve } from "./halve";
import type { Point, Ring } from "./outline";
import { plank } from "./plank";
import { lay, type Solid } from "./shell";
import { type Finish, slab } from "./slab";
import { globe, sweep } from "./sweep";
import { tube } from "./tube";

/* Un cuerpo tiene una superficie, que es lo que se ve en reposo, y una nube de
   granos sobre ella, con la que se forma y se deshace. Cada una se construye la
   primera vez que alguien la pide. */
export class Body {
  private readonly grains: () => Cloud;
  private readonly surface: () => Solid;
  private made?: Cloud;
  private built?: Solid;

  constructor(grains: () => Cloud, surface: () => Solid) {
    this.grains = grains;
    this.surface = surface;
  }

  get cloud() {
    return this.made ??= this.grains();
  }

  get solid() {
    return this.built ??= this.surface();
  }
}

/* Cuerpos hechos de granos a la misma distancia, `gap`. Se pueden construir por
   partes, para repartir el trabajo entre fotogramas. */
export class Workshop {
  readonly gap: number;
  private readonly parts: (() => unknown)[] = [];

  constructor(gap: number) {
    this.gap = gap;
  }

  /* Construye durante esos milisegundos, y al menos una parte. Devuelve `true`
     si queda alguna. */
  work(spare: number) {
    const end = performance.now() + spare;
    do this.parts.shift()?.();
    while (this.parts.length && performance.now() < end);
    return this.parts.length > 0;
  }

  slab(rings: readonly Ring[], depth: number, bevel: number, finish?: Finish) {
    return this.body(() => slab(this.gap, rings, depth, bevel, finish), () => plank(rings, depth, bevel, finish));
  }

  tube(path: readonly Point[], radius: number, ink = 0) {
    return this.body(() => tube(this.gap, path, radius, ink), () => sweep(path, radius, ink));
  }

  ball(radius: number, ink = 0) {
    return this.body(() => ball(this.gap, radius, ink), () => globe(radius, ink));
  }

  half(whole: Body, side: -1 | 1) {
    return this.body(() => half(whole.cloud, side), () => halve(whole.solid, side));
  }

  /* La misma pieza tumbada, con la base en el origen y la cara hacia arriba:
     con un disco sale un cilindro. */
  drum(rings: readonly Ring[], height: number, bevel: number, finish?: Finish) {
    return this.body(() => {
      const cloud = slab(this.gap, rings, height, bevel, finish);
      for (let at = 0; at < cloud.length; at += STRIDE) {
        const [y, z, ny, nz] = [cloud[at + 1], cloud[at + 2], cloud[at + 5], cloud[at + 6]];
        cloud[at + 1] = height + z;
        cloud[at + 2] = -y;
        cloud[at + 5] = nz;
        cloud[at + 6] = -ny;
      }
      return cloud;
    }, () => lay(plank(rings, height, bevel, finish), height));
  }

  private body(grains: () => Cloud, surface: () => Solid) {
    const body = new Body(grains, surface);
    this.parts.push(() => body.cloud, () => body.solid);
    return body;
  }
}
