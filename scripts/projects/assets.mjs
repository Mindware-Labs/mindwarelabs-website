/* Imágenes de la galería de proyectos.

     node scripts/projects/assets.mjs carpeta-de-capturas

   La carpeta contiene `<proyecto>-web.png` (escritorio, 16:10) y, si la
   composición lleva teléfono, `<proyecto>-phone.png` (390 × 844), ambas a
   densidad 2. De cada una salen un AVIF por densidad y un WebP de reserva. Las
   de escritorio suman un AVIF intermedio, de 1260 px. */

import { readdirSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const output = fileURLToPath(new URL("../../public/media/projects/", import.meta.url));
const source = process.argv[2];
if (!source) throw new Error("Falta la carpeta de capturas.");

for (const file of readdirSync(source).filter((name) => /-(web|phone)\.png$/.test(name))) {
  const { name } = parse(file);
  const width = name.endsWith("-phone") ? 260 : 840;
  const at = (density) => sharp(join(source, file)).resize({ width: width * density });
  const avif = { quality: 62, effort: 7, chromaSubsampling: "4:4:4" };
  const [small, large, webp, medium] = await Promise.all([
    at(1).avif(avif).toFile(join(output, `${name}.avif`)),
    at(2).avif(avif).toFile(join(output, `${name}@2x.avif`)),
    at(2).webp({ quality: 84, effort: 6 }).toFile(join(output, `${name}.webp`)),
    name.endsWith("-web") && at(1.5).avif(avif).toFile(join(output, `${name}@1.5x.avif`)),
  ]);
  console.log(`${name}  AVIF ${[small, medium, large].filter(Boolean).map(({ size }) => size).join(", ")}  WebP ${webp.size}`);
}
