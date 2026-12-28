/* Los granos ya colocados en una cara. Dice si cabe otro. */
export class Crowd {
  private readonly room: number;
  private readonly cells = new Map<number, number[]>();

  /* `room` es la distancia mínima entre dos granos. */
  constructor(room: number) {
    this.room = room;
  }

  add(x: number, y: number) {
    const cell = this.cell(Math.floor(x / this.room), Math.floor(y / this.room));
    const kept = this.cells.get(cell);
    if (kept) kept.push(x, y);
    else this.cells.set(cell, [x, y]);
  }

  fits(x: number, y: number) {
    const column = Math.floor(x / this.room);
    const row = Math.floor(y / this.room);
    for (let at = 0; at < 9; at++) {
      const cell = this.cells.get(this.cell(column - 1 + at % 3, row - 1 + Math.floor(at / 3)));
      if (!cell) continue;
      for (let i = 0; i < cell.length; i += 2) {
        if ((cell[i] - x) ** 2 + (cell[i + 1] - y) ** 2 < this.room * this.room) return false;
      }
    }
    return true;
  }

  private cell(column: number, row: number) {
    return (column + 2048) * 4096 + row + 2048;
  }
}
