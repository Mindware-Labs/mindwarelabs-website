/* Esculpe la corteza del hero a partir de los 8.625 vértices del modelo
   histórico. Es determinista: la misma entrada da el mismo archivo.

     node scripts/brain/build.mjs

   1. Volumen: cierre morfológico de los vértices sobre una rejilla. De ahí
      sale una superficie continua, con los lóbulos originales y sin huecos.
   2. Muestras: disco de Poisson sobre esa superficie.
   3. Pliegues: los surcos anatómicos trazados a mano sirven de semilla a un
      patrón de activación e inhibición, que rellena el resto con giros de
      ancho parecido. El cerebelo recibe láminas finas.
   4. Relieve: el patrón hunde los surcos e inclina las normales.

   Formato de salida, por muestra (10 bytes, columnas consecutivas):
   posición uint16 × 3 sobre ±RANGE, normal octaédrica int8 × 2,
   altura uint8 (0 surco, 255 cresta) y semilla uint8. */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CAMERA, POSE } from "../../components/home/brain/scene/config.ts";
import { RANGE } from "../../components/home/brain/scene/surface.ts";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const SPACING = 0.0119;
const STEM = 620;

let state = 0x4d574c;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* Surcos en la vista lateral del modelo original (z, y en milésimas). */
const FOLDS = [
  [392, 20, 310, 82, 179, 65, 85, 100, -36, 135, -158, 204],
  [2, 602, -30, 471, 10, 397, -6, 337, 55, 264, 54, 184],
  [154, 548, 96, 466, 135, 380, 117, 311, 186, 221, 162, 149],
  [-148, 546, -115, 431, -130, 350, -63, 269, -77, 218],
  [546, 310, 435, 330, 349, 392, 253, 388, 210, 451, 130, 474],
  [563, 167, 476, 223, 349, 213, 304, 276, 233, 260, 180, 296],
  [310, -62, 226, -17, 127, -29, 29, 15, -60, 11, -149, 64, -236, 56, -326, 158],
  [168, -162, 75, -103, -16, -117, -103, -69, -224, -48, -277, -4],
  [-126, 399, -249, 380, -332, 422, -431, 343],
  [-394, 292, -419, 196, -492, 126, -559, 151],
];
function foldDistance(z, y) {
  let nearest = Infinity;
  for (const path of FOLDS) {
    for (let i = 2; i < path.length; i += 2) {
      const dz = path[i] - path[i - 2], dy = path[i + 1] - path[i - 1];
      const az = z - path[i - 2], ay = y - path[i - 1];
      const t = clamp((az * dz + ay * dy) / (dz * dz + dy * dy));
      nearest = Math.min(nearest, Math.hypot(az - t * dz, ay - t * dy));
    }
  }
  return nearest / 1000;
}

/* ── Origen ───────────────────────────────────────────────────────────── */
const file = readFileSync(at("../../public/media/hero/brain-points.bin"));
const source = new Float32Array(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
const center = [0, 0, 0];
for (let i = 0; i < source.length; i++) center[i % 3] += source[i] / (source.length / 3);
const stemAxis = (t) => [0, -0.245 - 0.222 * t, -0.082 - 0.154 * t];

/* ── 1. Volumen ───────────────────────────────────────────────────────── */
const N = 176;
const H = (2 * RANGE) / N;
const CLOSE = 0.075;
const cell = (x, y, z) => x + N * (y + N * z);
const toGrid = (v) => (v + RANGE) / H - 0.5;

/* Distancia euclídea exacta al conjunto marcado, en celdas al cuadrado. */
function distanceTransform(inside) {
  const field = new Float32Array(N ** 3);
  for (let i = 0; i < field.length; i++) field[i] = inside(i) ? 0 : 1e8;
  const f = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
  for (const [step, a, b] of [[1, N, N * N], [N, 1, N * N], [N * N, 1, N]]) {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const start = i * a + j * b;
      for (let q = 0; q < N; q++) f[q] = field[start + q * step];
      let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < N; q++) {
        let s;
        do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k >= 0);
        k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < N; q++) {
        while (z[k + 1] < q) k++;
        field[start + q * step] = (q - v[k]) ** 2 + f[v[k]];
      }
    }
  }
  return field;
}

const seeds = new Uint8Array(N ** 3);
for (let i = 0; i < source.length; i += 3) {
  const [x, y, z] = [source[i], source[i + 1], source[i + 2]];
  const t = clamp((-0.245 - y) / 0.222);
  const axis = stemAxis(t);
  if (y < -0.27 && Math.hypot(x - axis[0], z - axis[2]) < 0.105) continue;
  seeds[cell(...[x, y, z].map((v, k) => Math.round(toGrid(v - center[k]))))] = 1;
}
const near = distanceTransform((i) => seeds[i] === 1);
const closing = (CLOSE / H) ** 2;
/* Exterior: lo que se alcanza desde el borde sin acercarse a los vértices. */
const outside = new Uint8Array(N ** 3);
const stack = [0]; outside[0] = 1;
while (stack.length) {
  const i = stack.pop();
  const x = i % N, y = Math.floor(i / N) % N, z = Math.floor(i / (N * N));
  for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
    const a = x + dx, b = y + dy, c = z + dz;
    if (a < 0 || b < 0 || c < 0 || a >= N || b >= N || c >= N) continue;
    const j = cell(a, b, c);
    if (!outside[j] && near[j] > closing) { outside[j] = 1; stack.push(j); }
  }
}
/* Campo con signo: negativo dentro. La superficie queda a la altura de los
   vértices originales, de modo que la silueta no cambia. */
let field = distanceTransform((i) => outside[i] === 1);
for (let i = 0; i < field.length; i++) field[i] = CLOSE - Math.sqrt(field[i]) * H;
const kernel = Array.from({ length: 9 }, (_, i) => Math.exp(-((i - 4) ** 2) / (2 * 1.7 ** 2)));
const kernelSum = kernel.reduce((a, b) => a + b);
for (const step of [1, N, N * N]) {
  const next = new Float32Array(field);
  for (let i = 4 * step; i < field.length - 4 * step; i++) {
    let sum = 0;
    for (let k = 0; k < 9; k++) sum += kernel[k] * field[i + (k - 4) * step];
    next[i] = sum / kernelSum;
  }
  field = next;
}
function sampleField(x, y, z) {
  const gx = clamp(toGrid(x), 0, N - 2), gy = clamp(toGrid(y), 0, N - 2), gz = clamp(toGrid(z), 0, N - 2);
  const ix = Math.floor(gx), iy = Math.floor(gy), iz = Math.floor(gz);
  const fx = gx - ix, fy = gy - iy, fz = gz - iz;
  let sum = 0;
  for (let k = 0; k < 8; k++) {
    const a = k & 1, b = (k >> 1) & 1, c = k >> 2;
    sum += (a ? fx : 1 - fx) * (b ? fy : 1 - fy) * (c ? fz : 1 - fz) * field[cell(ix + a, iy + b, iz + c)];
  }
  return sum;
}
function gradient(x, y, z) {
  const e = H * 1.2;
  const g = [
    sampleField(x + e, y, z) - sampleField(x - e, y, z),
    sampleField(x, y + e, z) - sampleField(x, y - e, z),
    sampleField(x, y, z + e) - sampleField(x, y, z - e),
  ];
  const length = Math.hypot(...g) || 1;
  return [g[0] / length, g[1] / length, g[2] / length, length / (2 * e)];
}

/* ── 2. Muestras ──────────────────────────────────────────────────────── */
function createGrid(size) {
  const map = new Map();
  const key = (a, b, c) => a + b * 1024 + c * 1048576;
  const of = (v) => Math.floor((v + 1) / size);
  return {
    add(p, i) { const k = key(of(p[0]), of(p[1]), of(p[2])); const b = map.get(k); if (b) b.push(i); else map.set(k, [i]); },
    each(p, visit) {
      const [a, b, c] = [of(p[0]), of(p[1]), of(p[2])];
      for (let x = a - 1; x <= a + 1; x++) for (let y = b - 1; y <= b + 1; y++) for (let z = c - 1; z <= c + 1; z++) {
        const bucket = map.get(key(x, y, z));
        if (bucket) for (const i of bucket) if (visit(i) === false) return;
      }
    },
  };
}
const shell = [];
for (let i = 0; i < field.length; i++) if (Math.abs(field[i]) < H) shell.push(i);
const points = [], normals = [];
const poisson = createGrid(SPACING);
for (let attempt = 0; attempt < 900000; attempt++) {
  const i = shell[Math.floor(random() * shell.length)];
  const p = [i % N, Math.floor(i / N) % N, Math.floor(i / (N * N))].map((v) => (v + random()) * H - RANGE);
  let g;
  for (let step = 0; step < 4; step++) {
    g = gradient(...p);
    const move = sampleField(...p) / Math.max(0.4, g[3]);
    for (let k = 0; k < 3; k++) p[k] -= g[k] * move;
  }
  if (Math.abs(sampleField(...p)) > 0.002) continue;
  let free = true;
  poisson.each(p, (j) => {
    const q = points[j];
    if ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < SPACING ** 2) return (free = false);
  });
  if (!free) continue;
  poisson.add(p, points.length);
  points.push(p);
  normals.push(g.slice(0, 3));
}
const count = points.length;

/* ── 3. Pliegues ──────────────────────────────────────────────────────── */
const WAVE = 0.098;
const reach = WAVE * 0.78;
const grid = createGrid(reach);
points.forEach((p, i) => grid.add(p, i));
const links = points.map((p, i) => {
  const out = [];
  grid.each(p, (j) => {
    const q = points[j];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const facing = normals[i][0] * normals[j][0] + normals[i][1] * normals[j][1] + normals[i][2] * normals[j][2];
    if (d < reach && facing > 0.1) out.push(j, d);
  });
  return out;
});
/* El cerebelo queda detrás y debajo del lóbulo temporal. */
const cerebellum = points.map(([, y, z]) => {
  const sy = y + center[1], sz = z + center[2];
  return smooth(-0.13, -0.17, sz) * smooth(0.015, -0.03, sy + (sz + 0.4) * 0.22);
});
const anchor = points.map(([x, y, z]) => {
  const lateral = smooth(0.09, 0.2, Math.abs(x));
  const traced = lateral * smooth(0.017, 0.007, foldDistance((z + center[2]) * 1000, (y + center[1]) * 1000));
  const midline = smooth(0.018, 0.006, Math.abs(x)) * smooth(-0.1, 0.05, y);
  return Math.max(traced, midline);
});
let wave = points.map(() => (random() - 0.5) * 0.3);
for (let round = 0; round < 60; round++) {
  wave = wave.map((_, i) => {
    let near = 0, nearSum = 0, far = 0, farSum = 0;
    for (let k = 0; k < links[i].length; k += 2) {
      const d = links[i][k + 1] / WAVE;
      const value = wave[links[i][k]];
      const a = Math.exp(-d * d / 0.045), b = Math.exp(-d * d / 0.17);
      near += a * value; nearSum += a;
      far += b * value; farSum += b;
    }
    const grown = Math.tanh(5.5 * (near / nearSum - far / farSum) + 0.5 * wave[i] + 0.5);
    return grown * (1 - anchor[i]) - anchor[i];
  });
}
/* Láminas del cerebelo: finas, casi horizontales y algo curvas. */
const folia = points.map(([x, y, z]) => {
  const bend = 0.05 * Math.sin(z * 9 + 0.6) + 0.02 * Math.sin(x * 17);
  return Math.sin((y + bend + z * 0.24) * (2 * Math.PI / 0.047));
});
const blur = (values, radius) => values.map((_, i) => {
  let sum = 0, total = 0;
  for (let k = 0; k < links[i].length; k += 2) {
    const w = Math.exp(-((links[i][k + 1] / radius) ** 2));
    sum += w * values[links[i][k]]; total += w;
  }
  return sum / total;
});
let height = blur(wave, 0.012).map((w, i) => {
  const cortex = smooth(-0.86, 0.02, w);
  const edge = smooth(0.18, 0.5, cerebellum[i]) * smooth(0.82, 0.5, cerebellum[i]);
  return (cortex * (1 - cerebellum[i]) + (0.32 + 0.62 * smooth(-0.9, 0.5, folia[i])) * cerebellum[i]) * (1 - 0.9 * edge);
});
height = blur(height, 0.0105);

/* ── 4. Relieve ───────────────────────────────────────────────────────── */
let samples = [];
for (let i = 0; i < count; i++) {
  const n = normals[i], p = points[i];
  const seed = Math.abs(n[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
  const dot = seed[0] * n[0] + seed[1] * n[1] + seed[2] * n[2];
  let t = seed.map((v, k) => v - n[k] * dot);
  const length = Math.hypot(...t); t = t.map((v) => v / length);
  const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  let uu = 1e-9, uv = 0, vv = 1e-9, uh = 0, vh = 0;
  for (let k = 0; k < links[i].length; k += 2) {
    const d = links[i][k + 1];
    if (d > 0.026) continue;
    const q = points[links[i][k]];
    const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const u = e[0] * t[0] + e[1] * t[1] + e[2] * t[2], v = e[0] * b[0] + e[1] * b[1] + e[2] * b[2];
    const w = Math.exp(-((d / 0.016) ** 2)), h = height[links[i][k]] - height[i];
    uu += w * u * u; uv += w * u * v; vv += w * v * v; uh += w * u * h; vh += w * v * h;
  }
  const det = uu * vv - uv * uv || 1;
  const depth = 0.04 - 0.024 * cerebellum[i];
  const gu = depth * (uh * vv - vh * uv) / det, gv = depth * (vh * uu - uh * uv) / det;
  const m = n.map((v, k) => v - gu * t[k] - gv * b[k]);
  const size = Math.hypot(...m);
  samples.push({
    p: p.map((v, k) => v + n[k] * depth * (height[i] - 0.8)),
    n: m.map((v) => v / size),
    h: height[i],
  });
}
/* Hundir los surcos estira sus paredes. Se añaden puntos intermedios hasta
   recuperar una densidad pareja sobre la superficie ya esculpida. */
const filled = createGrid(SPACING);
samples.forEach(({ p }, i) => filled.add(p, i));
for (const near of [2.2, 1.5]) {
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < links[i].length; k += 2) {
      const j = links[i][k];
      if (j <= i || links[i][k + 1] > SPACING * near) continue;
      const a = samples[i], b = samples[j];
      const span = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
      const parts = Math.floor(span / (SPACING * 0.9));
      for (let part = 1; part < parts; part++) {
        const t = part / parts;
        const p = a.p.map((v, c) => v + (b.p[c] - v) * t);
        let free = true;
        filled.each(p, (o) => {
          const q = samples[o].p;
          if ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < (SPACING * 0.86) ** 2) return (free = false);
        });
        if (!free) continue;
        const n = a.n.map((v, c) => v + (b.n[c] - v) * t);
        const size = Math.hypot(...n) || 1;
        filled.add(p, samples.length);
        samples.push({ p, n: n.map((v) => v / size), h: a.h + (b.h - a.h) * t });
      }
    }
  }
}
/* Tronco: cono que se afina hacia abajo, con fibras a lo largo. */
for (let i = 0; i < STEM; i++) {
  const t = (i + random()) / STEM, angle = i * 2.39996323 + random() * 0.4;
  const axis = stemAxis(t * 1.16 - 0.16);
  const radius = 0.071 - t * 0.034;
  const c = Math.cos(angle), s = Math.sin(angle);
  samples.push({
    p: [axis[0] + c * radius - center[0], axis[1] - center[1], axis[2] + s * radius - center[2]],
    n: [c, 0, s],
    h: 0.55 + 0.3 * Math.sin(angle * 7),
  });
}

/* ── 5. Visibilidad ───────────────────────────────────────────────────── */
/* La pieza solo se inclina unos grados. Se dibuja la profundidad en las poses
   extremas, con margen, y se descarta lo que no asoma en ninguna. */
/* Filas de la rotación XYZ de three. */
function rotation(x, y, z) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [
    [c * e, -c * f, d],
    [a * f + b * e * d, a * e - b * f * d, -b * c],
    [b * f - a * e * d, b * e + a * f * d, a * c],
  ];
}
const apply = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
const seen = new Uint8Array(samples.length);
const SIZE = 700, DISC = 0.0136;
for (const yaw of [-0.3, -0.15, 0, 0.15, 0.3]) for (const pitch of [-0.18, 0, 0.18]) {
  const pose = rotation(POSE.pitch + pitch, POSE.yaw + yaw, POSE.roll - yaw * 0.13);
  const front = new Float32Array(SIZE * SIZE).fill(-Infinity);
  const placed = samples.map(({ p, n }) => {
    const [x, y, z] = apply(pose, p);
    const scale = SIZE * 2 / (CAMERA.distance - z);
    return { x: SIZE / 2 + x * scale, y: SIZE / 2 + y * scale, z, r: DISC * scale, scale, n: apply(pose, n) };
  });
  for (const { x, y, z, r, scale, n } of placed) {
    if (n[2] < 0.02) continue;
    for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) {
      const dx = (i - x) / scale, dy = (j - y) / scale;
      const dz = -(dx * n[0] + dy * n[1]) / Math.max(0.22, n[2]);
      if (dx * dx + dy * dy + dz * dz > DISC * DISC) continue;
      const k = j * SIZE + i;
      if (z + dz > front[k]) front[k] = z + dz;
    }
  }
  placed.forEach(({ x, y, z, n }, i) => {
    if (seen[i] || n[2] < -0.16) return;
    for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) {
      if (z > front[Math.round(y + dy) * SIZE + Math.round(x + dx)] - 0.022) { seen[i] = 1; return; }
    }
  });
}
samples = samples.filter((_, i) => seen[i]);

/* ── Salida ───────────────────────────────────────────────────────────── */
/* La pose de reposo ordena las muestras de atrás hacia delante. */
const forward = rotation(POSE.pitch, POSE.yaw, POSE.roll)[2];
const depthOf = ({ p }) => p[0] * forward[0] + p[1] * forward[1] + p[2] * forward[2];
samples.sort((a, b) => depthOf(a) - depthOf(b));

const total = samples.length;
const out = Buffer.alloc(total * 10);
samples.forEach(({ p, n, h }, i) => {
  p.forEach((v, k) => out.writeUInt16LE(Math.round(clamp((v / RANGE + 1) / 2) * 65535), (i * 3 + k) * 2));
  const sum = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]);
  let u = n[0] / sum, v = n[1] / sum;
  if (n[2] < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
  out.writeInt8(Math.round(u * 127), total * 6 + i * 2);
  out.writeInt8(Math.round(v * 127), total * 6 + i * 2 + 1);
  out[total * 8 + i] = Math.round(clamp(h) * 255);
  out[total * 9 + i] = Math.floor(random() * 256);
});
/* Un modelo casi vacío indica un error de cálculo: se conserva el anterior. */
if (total < 10_000) throw new Error(`Solo ${total} muestras visibles`);
writeFileSync(at("../../public/media/hero/brain-surface.bin"), out);
console.log(`${total} muestras, ${out.length} bytes`);
