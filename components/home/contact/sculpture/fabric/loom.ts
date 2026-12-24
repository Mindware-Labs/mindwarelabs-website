import type { Spot } from "./fiber";

/* Números por grano: su sitio y tamaño en el brazo, su sitio y turno en la
   marca, y a qué parte pertenece. Aparte, en un byte cada uno, las normales con
   la tinta y con el tamaño en la marca. */
export const PLACES = 12;
export const SKINS = 8;

export type Fabric = { places: Float32Array<ArrayBuffer>; skins: Int8Array<ArrayBuffer>; count: number };

type Thread = {
  /* −1 a la izquierda, 1 a la derecha. En el eje del sobre, 0. */
  side: number;
  /* Distancia al centro del hueco. */
  way: number;
  part: "letter" | "fiber";
  size: number;
  ink?: number;
  mark: number;
  turn: number;
};

/* Azar repetible entre 0 y 1. */
const chance = (index: number) => {
  const value = Math.sin(index * 91.7 + 4.1) * 43758.5453;
  return value - Math.floor(value);
};

/* Reúne los granos en dos listas que crecen. */
export class Loom {
  private places = new Float32Array(PLACES * 8192);
  private skins = new Int8Array(SKINS * 8192);
  private count = 0;

  add([ax, ay, az, anx, any, anz]: Spot, [bx, by, bz, bnx, bny, bnz]: Spot, { side, way, part, size, ink = 0, mark, turn }: Thread) {
    if (this.count * PLACES === this.places.length) this.grow();
    this.places.set([ax, ay, az, size, bx, by, bz, turn, side, way, part === "letter" ? 1 : -1, chance(this.count)], this.count * PLACES);
    this.skins.set([anx, any, anz, ink, bnx, bny, bnz, mark].map((value) => Math.round(value * 127)), this.count * SKINS);
    this.count++;
  }

  get fabric(): Fabric {
    const { places, skins, count } = this;
    return { places: places.slice(0, count * PLACES), skins: skins.slice(0, count * SKINS), count };
  }

  private grow() {
    const [places, skins] = [this.places, this.skins];
    this.places = new Float32Array(places.length * 2);
    this.skins = new Int8Array(skins.length * 2);
    this.places.set(places);
    this.skins.set(skins);
  }
}
