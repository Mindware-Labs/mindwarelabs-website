/* Formas en las que se reorganiza la materia del cerebro.

   Cada forma reparte las mismas partículas: los `nodes` primeros dibujan
   aristas y el resto rellena caras. Se guardan dos texturas por forma:
   - `place`: posición (xyz) y tono, de 0 (sombra) a 1 (luz).
   - `grains`: escala del grano.
   Solo se muestrean las caras que ve la cámara y se descartan los puntos
   tapados por otra pieza: los discos no escriben profundidad. */

export const TEXTURE_WIDTH = 512;

type Keep = (index: number) => boolean;
type Vec = readonly [number, number, number];
type Box = { at: Vec; size: Vec; tone?: number; density?: number };
type Shape = { boxes: Box[]; scatter?: number; grain?: number; rotate: readonly [number, number] };

export const SHAPES = [
  "brain", "discovery", "design", "development", "delivery", "mark",
] as const;
export type ShapeName = (typeof SHAPES)[number];

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const box = (x: number, y: number, z: number, w: number, h: number, d: number, extra: Partial<Box> = {}): Box =>
  ({ at: [x, y, z], size: [w, h, d], ...extra });

/* ── Catálogo ──────────────────────────────────────────────────────────── */

/* El mismo sistema en tres estados: plano, montaje y pieza terminada. */
const SYSTEM: Box[] = [
  box(0, -0.38, 0, 0.92, 0.07, 0.92, { tone: 0.05, density: 0.8 }),
  box(-0.2, -0.17, -0.16, 0.42, 0.34, 0.46),
  box(0.25, -0.24, -0.16, 0.36, 0.2, 0.46, { tone: 0.05 }),
  box(-0.02, -0.26, 0.26, 0.78, 0.16, 0.26, { tone: 0.08 }),
  box(-0.2, 0.15, -0.16, 0.3, 0.28, 0.32, { tone: -0.12 }),
  box(0.25, -0.03, -0.16, 0.24, 0.2, 0.3, { tone: -0.05 }),
  box(-0.2, 0.36, -0.16, 0.18, 0.12, 0.18, { tone: -0.32, density: 2 }),
];
const TURN = [0.46, -0.72] as const;

function development(): Shape {
  const lift = [0, 0, 0.05, 0.1, 0.13, 0.26, 0.24];
  const shift = [0, 0, 0.08, 0, 0, 0.05, 0.05];
  const boxes = SYSTEM.map((b, i) => ({ ...b, at: [b.at[0] + shift[i], b.at[1] + lift[i], b.at[2] + shift[i]] as const }));
  return { boxes, rotate: TURN, scatter: 0.07, grain: 1.12 };
}

const CATALOG: Partial<Record<ShapeName, () => Shape>> = {
  design: () => ({ boxes: SYSTEM.map((b) => ({ ...b, density: 0 })), rotate: TURN }),
  development,
  delivery: () => ({ boxes: SYSTEM, rotate: TURN, grain: 1.28 }),
};

/* ── Muestreo ──────────────────────────────────────────────────────────── */

const LIGHT: Vec = [-0.46, 0.66, 0.59];

function fill(name: ShapeName, shape: Shape, total: number, nodes: number, keep: Keep, place: Float32Array, grains: Float32Array) {
  const random = createRandom(0x51 + SHAPES.indexOf(name) * 977);
  const [pitch, yaw] = shape.rotate;
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const turn = (x: number, y: number, z: number): Vec => {
    const tx = x * cy + z * sy;
    const tz = -x * sy + z * cy;
    return [tx, y * cp - tz * sp, y * sp + tz * cp];
  };
  /* Dirección hacia la cámara en el espacio de la forma. */
  const toCamera: Vec = [-sy * cp, sp, cy * cp];
  const { boxes } = shape;

  const hidden = (p: Vec, self: number) => {
    for (let i = 0; i < boxes.length; i++) {
      if (i === self) continue;
      const { at, size } = boxes[i];
      let near = 0.004, far = Infinity;
      for (let a = 0; a < 3; a++) {
        const d = Math.abs(toCamera[a]) < 1e-5 ? 1e-5 : toCamera[a];
        const t0 = (at[a] - size[a] / 2 - p[a]) / d, t1 = (at[a] + size[a] / 2 - p[a]) / d;
        near = Math.max(near, Math.min(t0, t1));
        far = Math.min(far, Math.max(t0, t1));
      }
      if (near < far) return true;
    }
    return false;
  };

  let cursor = 0;
  const put = (p: Vec, tone: number, scale: number) => {
    const i = cursor++ * 4;
    const q = turn(...p);
    place[i] = q[0]; place[i + 1] = q[1]; place[i + 2] = q[2]; place[i + 3] = Math.min(1, Math.max(0, tone));
    grains[cursor - 1] = scale;
  };
  const toneOf = (n: Vec) => {
    const [x, y, z] = turn(...n);
    return 0.1 + 0.86 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
  };
  /* Superficies con su área, para repartir el grano de forma uniforme. */
  type Face = { area: number; sample: () => { p: Vec; n: Vec; tone: number; self: number } };
  const faces: Face[] = [];
  const edges: { length: number; a: Vec; b: Vec; self: number }[] = [];
  boxes.forEach(({ at, size, tone = 0, density = 1 }, self) => {
    for (let a = 0; a < 3; a++) {
      const side = Math.sign(toCamera[a]) || 1;
      const b = (a + 1) % 3, c = (a + 2) % 3;
      const n = [0, 0, 0]; n[a] = side;
      if (density > 0) faces.push({
        area: size[b] * size[c] * density * (0.3 + (toneOf(n as unknown as Vec) + tone) * 1.2) * (0.35 + 0.65 * Math.abs(toCamera[a])),
        sample: () => {
          const p = [0, 0, 0];
          p[a] = at[a] + side * size[a] / 2;
          p[b] = at[b] + (random() - 0.5) * size[b];
          p[c] = at[c] + (random() - 0.5) * size[c];
          return { p: p as unknown as Vec, n: n as unknown as Vec, tone, self };
        },
      });
      /* Aristas paralelas a `a`. En el plano se dibujan todas; en una pieza
         sólida, solo las tres que ve la cámara. */
      for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
        if (density > 0 && sb !== Math.sign(toCamera[b]) && sc !== Math.sign(toCamera[c])) continue;
        const from = [0, 0, 0], to = [0, 0, 0];
        from[a] = at[a] - size[a] / 2; to[a] = at[a] + size[a] / 2;
        from[b] = to[b] = at[b] + sb * size[b] / 2;
        from[c] = to[c] = at[c] + sc * size[c] / 2;
        edges.push({ length: size[a], a: from as unknown as Vec, b: to as unknown as Vec, self: density > 0 ? self : NaN });
      }
    }
  });
  const pick = <T,>(items: T[], weight: (item: T) => number) => {
    const sums: number[] = [];
    let sum = 0;
    for (const item of items) sums.push((sum += weight(item)));
    return () => {
      const target = random() * sum;
      return items[Math.max(0, sums.findIndex((s) => s >= target))];
    };
  };
  const nextEdge = edges.length ? pick(edges, (e) => e.length) : null;
  const nextFace = faces.length ? pick(faces, (f) => f.area) : null;
  const facePoint = (scale: number) => {
    for (let tries = 0; ; tries++) {
      const { p, n, tone, self } = nextFace!().sample();
      if (tries < 12 && hidden(p, self)) continue;
      const s = shape.scatter && random() < 0.16 ? shape.scatter : 0;
      put([p[0] + (random() - 0.5) * s * 4, p[1] + random() * s * 5, p[2] + (random() - 0.5) * s * 4], toneOf(n) + tone, scale);
      return;
    }
  };
  const edgePoint = (scale: number) => {
    for (let tries = 0; ; tries++) {
      const { a, b, self } = nextEdge!();
      const t = random();
      const p: Vec = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      if (tries < 12 && !Number.isNaN(self) && hidden(p, self)) continue;
      put(p, 0.95, scale);
      return;
    }
  };

  for (let i = 0; i < total; i++) {
    if (!keep(i)) { cursor++; continue; }
    const node = i < nodes;
    const grain = (node ? 0.62 + random() * 0.3 : 0.34 + random() * 0.26) * (shape.grain ?? 1);
    if (nextEdge && (node || !nextFace)) edgePoint(nextFace ? grain : grain * (node ? 1.1 : 0.9));
    else if (nextFace) facePoint(grain);
  }
}

/* Descubrimiento: un hilo enredado y materia suelta alrededor. */
function fillDiscovery(total: number, nodes: number, place: Float32Array, grains: Float32Array) {
  const random = createRandom(0x77);
  const thread = (t: number): Vec => {
    const a = t * Math.PI * 2;
    return [
      0.36 * Math.sin(5 * a + 0.4) + 0.17 * Math.sin(11 * a),
      0.3 * Math.cos(7 * a) + 0.13 * Math.sin(13 * a + 1.1),
      0.34 * Math.sin(8 * a + 2) + 0.1 * Math.cos(3 * a),
    ];
  };
  for (let i = 0; i < total; i++) {
    const p = thread(random());
    const loose = i >= nodes && random() < 0.42;
    const spread = loose ? 0.5 * random() * random() : i < nodes ? 0.008 : 0.022;
    const k = i * 4;
    for (let axis = 0; axis < 3; axis++) place[k + axis] = p[axis] * (loose ? 1.12 : 1) + (random() + random() - 1) * spread;
    place[k + 3] = loose ? 0.15 + random() * 0.4 : 0.42 + 0.9 * (p[2] + 0.3) + random() * 0.15;
    grains[i] = i < nodes ? 0.7 + random() * 0.35 : 0.34 + random() * 0.3;
  }
}

/* El símbolo de la marca, muestreado del alfa del logo original. */
function fillMark(image: ImageData | null, total: number, nodes: number, place: Float32Array, grains: Float32Array) {
  const random = createRandom(0x99);
  const inside: number[] = [];
  const border: number[] = [];
  if (image) {
    const { width, height, data: pixels } = image;
    const alpha = (x: number, y: number) => x < 0 || y < 0 || x >= width || y >= height ? 0 : pixels[(y * width + x) * 4 + 3];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (alpha(x, y) < 128) continue;
      inside.push(x, y);
      if (alpha(x - 1, y) < 128 || alpha(x + 1, y) < 128 || alpha(x, y - 1) < 128 || alpha(x, y + 1) < 128) border.push(x, y);
    }
  }
  const size = image ? Math.max(image.width, image.height) : 1;
  for (let i = 0; i < total; i++) {
    const source = i < nodes ? border : inside;
    const k = i * 4;
    if (source.length) {
      const j = Math.floor(random() * source.length / 2) * 2;
      place[k] = (source[j] + random() - image!.width / 2) / size * 1.2;
      place[k + 1] = -(source[j + 1] + random() - image!.height / 2) / size * 1.2;
      place[k + 2] = (random() - 0.5) * 0.09;
    }
    place[k + 3] = 0.45 + random() * 0.4;
    grains[i] = i < nodes ? 0.6 + random() * 0.25 : 0.34 + random() * 0.24;
  }
}

export function layerHeight(total: number) {
  return Math.ceil(total / TEXTURE_WIDTH);
}

export function buildShape(index: number, total: number, nodes: number, keep: Keep, mark: ImageData | null) {
  const layer = TEXTURE_WIDTH * layerHeight(total);
  const place = new Float32Array(layer * 4);
  const grains = new Float32Array(layer);
  const name = SHAPES[index];
  if (name === "discovery") fillDiscovery(total, nodes, place, grains);
  else if (name === "mark") fillMark(mark, total, nodes, place, grains);
  else if (CATALOG[name]) fill(name, CATALOG[name](), total, nodes, keep, place, grains);
  return { place, grains };
}
