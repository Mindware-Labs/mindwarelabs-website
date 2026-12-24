/* Altura del paisaje para los granos que salen de él o vuelven, en píxeles:
   una medida cada pocos píxeles y varias distancias. */
export class Floors {
  readonly columns: number;
  readonly rows = 6;
  readonly heights: Float32Array;
  private readonly width: number;

  constructor(width: number) {
    this.width = width;
    this.columns = Math.max(2, Math.min(256, Math.ceil(width / 5)));
    this.heights = new Float32Array(this.columns * this.rows);
  }

  /* `floor` devuelve la altura en ese punto, con la distancia de 0 a 1. */
  read(floor: (left: number, far: number) => number) {
    for (let row = 0, i = 0; row < this.rows; row++) {
      for (let column = 0; column < this.columns; column++, i++) {
        this.heights[i] = floor(column / (this.columns - 1) * this.width, 0.12 + 0.5 * row / (this.rows - 1));
      }
    }
  }
}
