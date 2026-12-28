/* Onda de las pantallas en reposo del muro.

     node scripts/projects/rest-wave.mjs

   Una superficie de partículas nace junto al canto interior, cruza el panel y
   se abre hacia afuera. El lado izquierdo usa la misma imagen en espejo. La
   perspectiva estrecha el panel, así que cada grano se dibuja más ancho que
   alto para verse redondo. El resultado es determinista. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const file = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

/* Panel de referencia. La imagen sobresale por el lado interior para poder
   deslizarse: es el -12% de `.rest::before` en wall/rest.module.css. */
const WIDTH = 906;
const HEIGHT = WIDTH * 0.625;
const LEAD = WIDTH * 0.12;

const COLUMNS = 88;
const ROWS = 36;
const NODES = 15;
const RADIUS = 1.8;
const STRETCH = 1.6;
const OPACITY = 0.9;

const TAU = Math.PI * 2;
const ramp = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

let seed = 20261222;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};

/* `s` va del canto interior al exterior. `d`, de la cresta al fondo. */
const surface = (s, d) =>
  0.835 - 0.41 * ramp(-0.12, 1.02, s) + 0.045 * Math.sin(TAU * (s * 1.1 + 0.05))
  - (0.13 + 0.44 * s ** 0.9) * d ** 1.1
  + 0.04 * d * Math.sin(TAU * (s * 1.35 + d * 0.55 + 0.12));

/* Unos pocos granos mayores, como las neuronas del cerebro, sin tocarse. */
const nodes = [];
while (nodes.length < NODES) {
  const row = Math.floor(random() ** 1.3 * ROWS * 0.75);
  const column = Math.floor((0.17 + 0.72 * random()) * COLUMNS);
  if (nodes.every((node) => Math.hypot((node.column - column) * 1.4, node.row - row) > 6)) nodes.push({ row, column });
}

const grains = [];
for (let row = 0; row < ROWS; row++) for (let column = 0; column < COLUMNS; column++) {
  const d = row / (ROWS - 1);
  const t = (column + (row % 2) * 0.5) / (COLUMNS - 0.5);
  /* La separación crece hacia afuera y compensa parte de la perspectiva. */
  const s = 0.01 + 0.99 * (0.84 * t + 0.16 * t * t);
  /* Las laderas que miran a la luz se afinan y las otras se cargan. */
  const shade = 0.5 + 0.5 * Math.sin(TAU * (s * 1.2 + d * 0.72 - 0.16));
  const node = nodes.some((item) => item.row === row && item.column === column);
  const radius = RADIUS * (node ? 1.7 : (1 - 0.46 * d) * (0.66 + 0.44 * shade));
  const opacity = OPACITY * ramp(0, 0.22, s) * (node ? 0.95 - 0.5 * d : (1 - d) ** 0.85 * (0.34 + 0.66 * shade));
  if (opacity < 0.014) continue;
  grains.push(`<ellipse cx="${(LEAD + s * WIDTH).toFixed(2)}" cy="${(surface(s, d) * HEIGHT).toFixed(2)}" rx="${(radius * STRETCH).toFixed(2)}" ry="${radius.toFixed(2)}" opacity="${opacity.toFixed(3)}"/>`);
}

/* El color es uniforme y el dibujo va en la transparencia. Así pesa menos y
   los bordes de los granos no arrastran otro tono. */
const width = 1600;
const height = Math.round((width * HEIGHT) / (WIDTH + LEAD));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${WIDTH + LEAD} ${HEIGHT}">${grains.join("")}</svg>`;
const alpha = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
const color = readFileSync(file("src/styles/globals.css"), "utf8").match(/--color-plum-450: (#\w{6});/)[1];
const { size } = await sharp({ create: { width, height, channels: 3, background: color } })
  .joinChannel(alpha, { raw: { width, height, channels: 1 } })
  .avif({ quality: 50, effort: 7 })
  .toFile(file("src/assets/projects/rest-wave.avif"));
console.log(`rest-wave.avif  ${width} × ${height}  ${grains.length} granos  ${size} bytes`);
