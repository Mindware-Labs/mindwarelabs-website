import { ball } from "./ball";
import { type Cloud, half, STRIDE } from "./cloud";
import type { Point, Ring } from "./outline";
import { type Finish, slab } from "./slab";
import { tube } from "./tube";

/* Un cuerpo se construye la primera vez que alguien pide su nube. */
export class Body {
  private readonly recipe: () => Cloud;
  private made?: Cloud;

  constructor(recipe: () => Cloud) {
    this.recipe = recipe;
  }

  get cloud() {
    return this.made ??= this.recipe();
  }
}

/* Cuerpos hechos de granos a la misma distancia, `gap`. Se pueden construir de
   uno en uno, para repartir el trabajo entre fotogramas. */
export class Workshop {
  readonly gap: number;
  private readonly bodies: Body[] = [];

  constructor(gap: number) {
    this.gap = gap;
  }

  /* Construye el siguiente. Devuelve `true` si queda alguno. */
  work() {
    void this.bodies.shift()?.cloud;
    return this.bodies.length > 0;
  }

  slab(rings: readonly Ring[], depth: number, bevel: number, finish?: Finish) {
    return this.body(() => slab(this.gap, rings, depth, bevel, finish));
  }

  tube(path: readonly Point[], radius: number, ink = 0) {
    return this.body(() => tube(this.gap, path, radius, ink));
  }

  ball(radius: number, ink = 0) {
    return this.body(() => ball(this.gap, radius, ink));
  }

  half(whole: Body, side: -1 | 1) {
    return this.body(() => half(whole.cloud, side));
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
    });
  }

  private body(recipe: () => Cloud) {
    const body = new Body(recipe);
    this.bodies.push(body);
    return body;
  }
}
