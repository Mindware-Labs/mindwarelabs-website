/* node scripts/perf/visual/where.mjs <antes.png> <después.png>
   Dice en qué rectángulos cambian dos capturas del mismo tamaño. */

import sharp from "sharp";

const [a, b] = await Promise.all(process.argv.slice(2, 4).map((path) => sharp(path).flatten({ background: "#ffffff" }).raw().toBuffer({ resolveWithObject: true })));
const { width, height } = a.info;
const CELL = 24;
const cells = new Map();
for (let i = 0; i < a.data.length; i += 3) {
  const gap = Math.max(...[0, 1, 2].map((k) => Math.abs(a.data[i + k] - b.data[i + k])));
  if (gap < 6) continue;
  const [x, y] = [i / 3 % width, Math.floor(i / 3 / width)];
  const key = `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
  const cell = cells.get(key) ?? { x: [x, x], y: [y, y], count: 0, most: 0 };
  cells.set(key, cell);
  cell.x = [Math.min(cell.x[0], x), Math.max(cell.x[1], x)];
  cell.y = [Math.min(cell.y[0], y), Math.max(cell.y[1], y)];
  cell.count++;
  cell.most = Math.max(cell.most, gap);
}
console.log(`${width} × ${height}`);
for (const { x, y, count, most } of [...cells.values()].sort((p, q) => q.count - p.count).slice(0, 14)) console.log(`x ${x.join("–")}  y ${y.join("–")}  ${count} px  máx ${most}`);
