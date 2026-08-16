/* Genera public/models/brain-lobes.bin: a qué lóbulo pertenece cada uno de los
   8.625 puntos de la nube.
 *
 * La sección del atlas separa el cerebro en seis piezas, una por capacidad. La
 * pregunta es por dónde se corta. La primera tentativa fue un Voronoi esférico
 * sobre las direcciones de anclaje —el punto va al ancla con la que más se
 * alinea—, y está mal: eso reparte el volumen en CUÑAS que salen del centro,
 * así que al separarse cada pieza enseña una cara plana y las seis dejan un
 * hueco rectangular en medio. Se ve, rasterizado, en scratchpad/radial-*.png.
 *
 * Lo que sí produce lóbulos es agrupar por POSICIÓN: k-medias sobre las
 * coordenadas, sembrado en las direcciones de anclaje para que el resultado sea
 * determinista y cada grupo caiga donde su disciplina tiene su sitio. Las
 * piezas salen compactas, con relieve, y siguen pareciendo anatomía cuando se
 * apartan.
 *
 * Se hornea aquí y no en el navegador por dos razones: son 27 iteraciones sobre
 * 8.625 puntos (43 ms de hilo principal medidos en Node, más en un móvil), y
 * sobre todo porque hornearlo deja UNA sola implementación del algoritmo. Si se
 * calculara también en el cliente habría dos, y nada garantizaría que no
 * divergen.
 *
 * Uso: node scripts/build-lobes.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POINTS = path.join(ROOT, "public/models/brain-points.bin");
const OUT = path.join(ROOT, "public/models/brain-lobes.bin");

const DEG = Math.PI / 180;

/* Mismas anclas que SERVICE_ANCHOR en components/BrainModel.tsx. Aquí solo
   siembran el agrupamiento: tres alturas × dos flancos, que es la rejilla en la
   que se despliega el atlas. */
const SEEDS = [
  { azimuth: -58, elevation: 40 },
  { azimuth: 58, elevation: 40 },
  { azimuth: -120, elevation: 2 },
  { azimuth: 120, elevation: 2 },
  { azimuth: -48, elevation: -48 },
  { azimuth: 48, elevation: -48 },
];

const buf = fs.readFileSync(POINTS);
const points = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
const n = points.length / 3;
if (!Number.isInteger(n)) throw new Error("brain-points.bin no es múltiplo de 3");

/* Centroide y radio de referencia: las semillas se colocan a media distancia
   del centro en la dirección de cada ancla. */
let cx = 0, cy = 0, cz = 0;
for (let i = 0; i < points.length; i += 3) {
  cx += points[i]; cy += points[i + 1]; cz += points[i + 2];
}
cx /= n; cy /= n; cz /= n;

const radii = new Float64Array(n);
for (let i = 0, k = 0; i < points.length; i += 3, k++) {
  radii[k] = Math.hypot(points[i] - cx, points[i + 2] - cz);
}
radii.sort();
const sweep = radii[Math.floor(n * 0.999)];

const rel = new Float64Array(n * 3);
for (let k = 0; k < n; k++) {
  rel[k * 3] = points[k * 3] - cx;
  rel[k * 3 + 1] = points[k * 3 + 1] - cy;
  rel[k * 3 + 2] = points[k * 3 + 2] - cz;
}

let centers = SEEDS.map(({ azimuth, elevation }) => {
  const az = azimuth * DEG;
  const el = elevation * DEG;
  const r = sweep * 0.55;
  return [
    Math.sin(az) * Math.cos(el) * r,
    Math.sin(el) * r,
    Math.cos(az) * Math.cos(el) * r,
  ];
});

const label = new Uint8Array(n);
const previous = new Uint8Array(n).fill(255);
let iterations = 0;
for (let it = 1; it <= 100; it++) {
  let moved = 0;
  for (let k = 0; k < n; k++) {
    let best = 0;
    let bestD = Infinity;
    for (let c = 0; c < centers.length; c++) {
      const dx = rel[k * 3] - centers[c][0];
      const dy = rel[k * 3 + 1] - centers[c][1];
      const dz = rel[k * 3 + 2] - centers[c][2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best !== previous[k]) moved++;
    label[k] = best;
  }
  previous.set(label);
  const acc = centers.map(() => [0, 0, 0, 0]);
  for (let k = 0; k < n; k++) {
    const c = label[k];
    acc[c][0] += rel[k * 3];
    acc[c][1] += rel[k * 3 + 1];
    acc[c][2] += rel[k * 3 + 2];
    acc[c][3]++;
  }
  centers = acc.map((a, i) => (a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3]] : centers[i]));
  iterations = it;
  if (moved === 0) break;
}

const count = new Array(centers.length).fill(0);
for (let k = 0; k < n; k++) count[label[k]]++;
if (count.some((c) => c < n / 12)) {
  throw new Error(`lóbulo degenerado: ${count.join("/")}`);
}

fs.writeFileSync(OUT, Buffer.from(label.buffer));

console.log(`puntos            ${n}`);
console.log(`converge en       ${iterations} iteraciones`);
console.log(`masa por lóbulo   ${count.join(" / ")}`);
console.log(`centroides        ${centers.map((c) => c.map((v) => v.toFixed(3)).join(",")).join("  |  ")}`);
console.log(`escrito           ${path.relative(ROOT, OUT)} (${label.length} B)`);
