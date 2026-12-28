/* La superficie de un cuerpo, para la tarjeta gráfica. */
export type Solid = {
  /* Triángulos. De cada esquina: posición, tinta propia, normal, recorrido, de 0
     a 1, y si va lisa. En una pieza menuda o en un canto la trama no cabe. */
  faces: Float32Array<ArrayBuffer>;
  /* Aristas: un extremo, su tinta, el otro extremo y un hueco. */
  lines: Float32Array<ArrayBuffer>;
};
/* Números de una esquina y de una arista. */
export const VERTEX = 9;
export const LINE = 8;

type Spot = readonly [x: number, y: number, z: number];
export type Corner = { at: Spot; up: Spot; way?: number; satin?: boolean };

const less = (a: Spot, b: Spot): Spot => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export class Shell {
  private readonly ink: number;
  private readonly faces: number[] = [];
  private readonly lines: number[] = [];

  constructor(ink: number) {
    this.ink = ink;
  }

  /* El orden de las esquinas da igual: mira hacia donde digan sus normales. */
  face(a: Corner, b: Corner, c: Corner) {
    const [u, v] = [less(b.at, a.at), less(c.at, a.at)];
    const out = [0, 1, 2].reduce((sum, i) => {
      const [j, k] = [(i + 1) % 3, (i + 2) % 3];
      return sum + (u[j] * v[k] - u[k] * v[j]) * (a.up[i] + b.up[i] + c.up[i]);
    }, 0);
    if (!out) return;
    for (const { at, up, way = 0, satin = false } of out > 0 ? [a, b, c] : [a, c, b]) this.faces.push(...at, this.ink, ...up, way, Number(satin));
  }

  quad(a: Corner, b: Corner, c: Corner, d: Corner) {
    this.face(a, b, c);
    this.face(b, d, c);
  }

  line(from: Spot, to: Spot, ink: number) {
    this.lines.push(...from, ink, ...to, 0);
  }

  get solid(): Solid {
    return { faces: new Float32Array(this.faces), lines: new Float32Array(this.lines) };
  }
}

/* La misma pieza tumbada: la cara mira hacia arriba, a esa altura. */
export function lay({ faces, lines }: Solid, height: number): Solid {
  const turn = (list: Solid["faces"], at: number, lift: number) => {
    const [y, z] = [list[at + 1], list[at + 2]];
    list[at + 1] = lift + z;
    list[at + 2] = -y;
  };
  for (let at = 0; at < faces.length; at += VERTEX) { turn(faces, at, height); turn(faces, at + 4, 0); }
  for (let at = 0; at < lines.length; at += LINE) { turn(lines, at, height); turn(lines, at + 4, height); }
  return { faces, lines };
}
