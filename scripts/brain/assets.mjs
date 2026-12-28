/* Recursos derivados de la escena.

     node scripts/brain/assets.mjs captura.png [captura-oscura.png]

   `captura.png` es el primer fotograma de BrainCanvas con `running={false}`,
   a 640 px y dos muestras por eje, con fondo transparente. De ahí salen el
   WebP de reserva, los dos AVIF y la tarjeta social. La máscara de formación
   se calcula desde brain-surface.bin: cuatro planos de profundidad, de atrás hacia delante. */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { Euler, Matrix4 } from "three";
import { CAMERA, POSE } from "../../components/home/brain/scene/config.ts";
import { decodeSurface } from "../../components/home/brain/scene/surface.ts";

const media = (name) => fileURLToPath(new URL(`../../public/media/hero/${name}`, import.meta.url));
const [, , capture, dark] = process.argv;

/* ── Máscara ──────────────────────────────────────────────────────────── */
const QUAD = 704;
const file = readFileSync(media("brain-surface.bin"));
const { count, position, normal } = decodeSurface(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
const m = new Matrix4().makeRotationFromEuler(new Euler(POSE.pitch, POSE.yaw, POSE.roll)).setPosition(POSE.x, POSE.y, -CAMERA.distance).elements;
const scale = QUAD / 2 / Math.tan(CAMERA.fov * Math.PI / 360);
const dots = [];
for (let i = 0; i < count * 4; i += 4) {
  const [x, y, z, height] = position.subarray(i, i + 4);
  const view = [0, 1, 2].map((k) => x * m[k] + y * m[4 + k] + z * m[8 + k] + m[12 + k]);
  const facing = normal[i] * m[2] + normal[i + 1] * m[6] + normal[i + 2] * m[10];
  if (facing < 0.05) continue;
  dots.push({ x: QUAD / 2 - scale * view[0] / view[2], y: QUAD / 2 + scale * view[1] / view[2], z: view[2], r: 0.55 + 0.75 * (1 - height) });
}
dots.sort((a, b) => a.z - b.z);
const pixels = Buffer.alloc(QUAD * QUAD * 16);
dots.forEach(({ x, y, r }, i) => {
  const plane = Math.min(3, Math.floor(i * 4 / dots.length));
  const ox = plane % 2 * QUAD, oy = Math.floor(plane / 2) * QUAD;
  for (let v = Math.floor(y - r - 1); v <= y + r + 1; v++) for (let u = Math.floor(x - r - 1); u <= x + r + 1; u++) {
    if (u < 0 || v < 0 || u >= QUAD || v >= QUAD) continue;
    const alpha = Math.min(1, Math.max(0, r + 0.5 - Math.hypot(u + 0.5 - x, v + 0.5 - y)));
    const k = ((oy + v) * QUAD * 2 + ox + u) * 4 + 3;
    pixels[k] = Math.max(pixels[k], alpha * 255);
  }
});
const jobs = [
  sharp(pixels, { raw: { width: QUAD * 2, height: QUAD * 2, channels: 4 } })
    .webp({ quality: 1, alphaQuality: 60, effort: 6 }).toFile(media("brain-depth.webp")),
];

/* ── Póster ───────────────────────────────────────────────────────────── */
if (capture) {
  const avif = (quality) => ({ quality, chromaSubsampling: "4:4:4", effort: 7 });
  jobs.push(
    sharp(capture).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(media("brain-poster.webp")),
    sharp(capture).avif(avif(56)).toFile(media("brain-poster-1280.avif")),
    sharp(capture).resize(960).avif(avif(40)).toFile(media("brain-poster-960.avif")),
    /* Tarjeta social: el mismo póster sobre su fondo de luz y partículas. */
    sharp(capture).resize(524).extract({ left: 0, top: 22, width: 524, height: 502 }).toBuffer()
      .then((brain) => sharp(fileURLToPath(new URL("./social-background.webp", import.meta.url)))
        .composite([{ input: brain, left: 342, top: 0 }])
        .jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })
        .toFile(media("mindware-labs-social.jpg"))),
  );
}
/* El póster del tema oscuro, con la misma pose. */
if (dark) {
  jobs.push(
    sharp(dark).avif({ quality: 56, chromaSubsampling: "4:4:4", effort: 7 }).toFile(media("brain-poster-dark-1280.avif")),
    sharp(dark).resize(960).avif({ quality: 40, chromaSubsampling: "4:4:4", effort: 7 }).toFile(media("brain-poster-dark-960.avif")),
  );
}
for (const { format, width, size } of await Promise.all(jobs)) console.log(format, width, size);
