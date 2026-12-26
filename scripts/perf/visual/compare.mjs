/* node scripts/perf/visual/compare.mjs <antes> <después> [salida.json] [--all]
   Compara dos carpetas de `capture.mjs`. Por imagen: parte de los píxeles que
   cambia, la mayor diferencia, la relación señal-ruido y el parecido
   estructural de 0 a 1. Solo escribe las que no son idénticas. */

import { existsSync, readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { round } from "../stats.mjs";

const [before, after, ...rest] = process.argv.slice(2);
const output = rest.find((value) => value.endsWith(".json"));

/* Sobre blanco, como se ven en la página. */
const pixels = (path) => sharp(path).flatten({ background: "#ffffff" }).raw().toBuffer({ resolveWithObject: true });
const lightness = (data, i) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

/* Parecido estructural (SSIM) en bloques de 8 × 8. Los planos no cuentan: si no,
   el blanco de la página taparía cualquier cambio. */
function likeness(a, b, width, height) {
  let sum = 0;
  let blocks = 0;
  for (let top = 0; top + 8 <= height; top += 8) {
    for (let left = 0; left + 8 <= width; left += 8) {
      let [ma, mb, saa, sbb, sab] = [0, 0, 0, 0, 0];
      for (let y = top; y < top + 8; y++) for (let x = left; x < left + 8; x++) {
        const i = (y * width + x) * 3;
        const [p, q] = [lightness(a, i), lightness(b, i)];
        ma += p; mb += q; saa += p * p; sbb += q * q; sab += p * q;
      }
      ma /= 64; mb /= 64;
      const [va, vb, both] = [saa / 64 - ma * ma, sbb / 64 - mb * mb, sab / 64 - ma * mb];
      if (va < 4 && vb < 4) continue;
      sum += ((2 * ma * mb + 6.5) * (2 * both + 58.5)) / ((ma * ma + mb * mb + 6.5) * (va + vb + 58.5));
      blocks++;
    }
  }
  return blocks ? sum / blocks : 1;
}

const results = [];
for (const name of readdirSync(before).filter((file) => file.endsWith(".png"))) {
  if (!existsSync(`${after}/${name}`)) { results.push({ name, missing: true }); continue; }
  const [a, b] = await Promise.all([before, after].map((folder) => pixels(`${folder}/${name}`)));
  if (a.data.length !== b.data.length || a.info.width !== b.info.width) { results.push({ name, size: [a.info.width, a.info.height, b.info.width, b.info.height] }); continue; }
  let [touched, plain, most, square] = [0, 0, 0, 0];
  for (let i = 0; i < a.data.length; i += 3) {
    let far = 0;
    for (let k = i; k < i + 3; k++) {
      const gap = Math.abs(a.data[k] - b.data[k]);
      square += gap * gap;
      if (gap > far) far = gap;
    }
    if (far > 2) touched++;
    if (far > 24) plain++;
    if (far > most) most = far;
  }
  const count = a.data.length / 3;
  results.push({
    name, most, touched: round(100 * touched / count, 3), plain: round(100 * plain / count, 3),
    psnr: square ? round(10 * Math.log10(255 ** 2 / (square / a.data.length)), 1) : null,
    ssim: most ? round(likeness(a.data, b.data, a.info.width, a.info.height), 4) : 1,
  });
}

const same = results.filter(({ most }) => most === 0);
for (const { name, missing, size, most, touched, plain, psnr, ssim } of results) {
  if (most === 0 && !rest.includes("--all")) continue;
  if (missing) console.log(name.padEnd(44), "falta");
  else if (size) console.log(name.padEnd(44), "otra medida", size.join(" "));
  else console.log(name.padEnd(44), `cambia ${touched} %`.padEnd(18), `a la vista ${plain} %`.padEnd(20), `máx ${most}`.padEnd(9), `PSNR ${psnr}`.padEnd(12), `SSIM ${ssim}`);
}
console.log(`${same.length} de ${results.length} idénticas.`);
if (output) writeFileSync(output, JSON.stringify(results, null, 1));
