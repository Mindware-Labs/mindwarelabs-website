import { place, reach, shrink, type View } from "./camera";

/* Azar repetible: el mismo grano en cada visita. */
function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/* La rejilla de granos para un lienzo. Las filas van de delante hacia atrás y
   se abren con la distancia, así que cada columna se ve vertical. */
export class Grid {
  readonly columns: number;
  readonly rows: number;
  readonly count: number;
  readonly x: Float32Array;
  readonly z: Float32Array;
  readonly chance: Float32Array;
  /* Hoja de trabajo de la luz: dos medidas por columna. */
  readonly skyline: Float32Array;
  /* Lo que la tarjeta gráfica recibe una vez: izquierda, suelo, escala de la
     altura y tamaño. */
  readonly places: Float32Array;
  /* Distancia entre granos sobre el paisaje, para calcular la pendiente. */
  readonly gapX: Float32Array;
  readonly gapZ: number;

  private readonly view: View;

  constructor(view: View) {
    this.view = view;
    const pitch = Math.min(7, Math.max(4.2, view.height / 92));
    const edge = reach(view);
    this.columns = Math.ceil(2 * edge * view.half / pitch);
    this.rows = Math.ceil(view.height * 0.82 / pitch);
    this.count = this.columns * this.rows;
    this.x = new Float32Array(this.count);
    this.z = new Float32Array(this.count);
    this.chance = new Float32Array(this.count);
    this.skyline = new Float32Array(this.columns * 2 + 2);
    this.places = new Float32Array(this.count * 4);
    this.gapX = new Float32Array(this.rows);
    this.gapZ = 1 / (this.rows - 1);

    const random = dice(20261223);
    for (let row = 0, i = 0; row < this.rows; row++) {
      const z = row * this.gapZ;
      const spread = edge / shrink(z);
      this.gapX[row] = 2 * spread / this.columns;
      for (let column = 0; column < this.columns; column++, i++) {
        /* Media posición de más en las filas alternas: sin columnas rectas. */
        this.x[i] = ((column + 0.25 + (row % 2) * 0.5) / this.columns * 2 - 1) * spread;
        this.z[i] = z;
        this.chance[i] = random();
        const { left, ground, lift } = place(view, this.x[i], z);
        this.places.set([left, ground, lift, pitch * (0.55 + 0.45 * shrink(z))], i * 4);
      }
    }
  }

  /* El grano de esa vertical, en píxeles, a esa distancia. */
  at(left: number, z: number) {
    const { view, columns, rows } = this;
    const across = (left - view.center) / (reach(view) * view.half);
    const column = Math.min(columns - 1, Math.max(0, Math.floor((across + 1) / 2 * columns)));
    return Math.floor(z * (rows - 1)) * columns + column;
  }
}
