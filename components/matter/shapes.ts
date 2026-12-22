/* Formas en las que se reorganiza la materia del cerebro.

   Cada forma reparte las mismas partículas: los `nodes` primeros dibujan
   aristas y el resto rellena caras. Se guardan dos texturas por forma:
   - `place`: posición (xyz) y tono, de 0 (sombra) a 1 (luz).
   - `flow`: recorrido en bucle (xyz) y escala del grano.
   Solo se muestrean las caras que ve la cámara y se descartan los puntos
   tapados por otra pieza: los discos no escriben profundidad. */

export const TEXTURE_WIDTH = 512;

type Keep = (index: number) => boolean;
type Vec = readonly [number, number, number];
type Box = { at: Vec; size: Vec; tone?: number; density?: number; edges?: boolean };
type Pipe = { from: Vec; to: Vec; radius?: number; share?: number };
type Shape = { boxes?: Box[]; pipes?: Pipe[]; balls?: { at: Vec; radius: number }[]; scatter?: number; night?: boolean; grain?: number; rotate?: readonly [number, number] };

export const SHAPES = [
  "brain", "software", "devices", "integrations", "automation", "cloud", "data",
  "discovery", "design", "development", "delivery", "studio", "mark",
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

function software(): Shape {
  /* Una aplicación separada en capas: base, paneles y controles. */
  const boxes = [
    box(0, 0, -0.16, 1.12, 0.78, 0.035, { density: 0.7 }),
    box(-0.43, 0, 0.0, 0.2, 0.68, 0.03, { tone: 0.12 }),
    box(0.11, 0.25, 0.04, 0.74, 0.15, 0.03),
    box(-0.075, -0.1, 0.12, 0.37, 0.42, 0.03, { tone: -0.05 }),
    box(0.32, -0.02, 0.18, 0.32, 0.25, 0.03, { tone: -0.25 }),
    box(0.32, -0.25, 0.1, 0.32, 0.12, 0.03, { tone: 0.1 }),
  ];
  [0.18, 0.31, 0.24].forEach((h, i) => boxes.push(box(-0.175 + i * 0.1, -0.27 + h / 2, 0.16, 0.06, h, 0.04, { tone: -0.35, density: 2 })));
  for (let i = 0; i < 4; i++) boxes.push(box(-0.43, 0.21 - i * 0.12, 0.04, 0.12, 0.035, 0.02, { tone: -0.35, density: 2 }));
  return { boxes, rotate: [0.18, -0.5] };
}

function devices(): Shape {
  const boxes = [
    box(-0.12, 0.12, -0.12, 0.92, 0.58, 0.03, { density: 0.8 }),
    box(-0.12, 0.12, -0.09, 0.82, 0.48, 0.012, { tone: 0.2, density: 0.6 }),
    box(-0.12, -0.2, 0.1, 0.98, 0.035, 0.46, { tone: -0.05 }),
    box(0.43, -0.06, 0.3, 0.27, 0.54, 0.035, { tone: -0.3, density: 1.4 }),
    box(0.43, -0.04, 0.325, 0.22, 0.4, 0.01, { tone: 0.25 }),
    box(-0.35, 0.2, -0.05, 0.28, 0.22, 0.02, { tone: -0.35, density: 1.5 }),
    box(0.03, 0.27, -0.05, 0.36, 0.05, 0.02, { tone: -0.2, density: 1.5 }),
    box(0.03, 0.17, -0.05, 0.36, 0.05, 0.02, { tone: 0, density: 1.5 }),
    box(0.43, 0.07, 0.345, 0.16, 0.13, 0.015, { tone: -0.35, density: 2 }),
    box(0.43, -0.07, 0.345, 0.16, 0.045, 0.015, { tone: -0.1, density: 2 }),
    box(0.43, -0.15, 0.345, 0.16, 0.045, 0.015, { tone: -0.1, density: 2 }),
  ];
  return { boxes, rotate: [0.2, -0.42] };
}

function integrations(): Shape {
  /* Piezas distintas conectadas a un mismo núcleo. */
  const ends: Vec[] = [[-0.52, 0.3, -0.05], [0.5, 0.34, -0.15], [-0.48, -0.3, 0.16], [0.52, -0.26, 0.12], [0.02, 0.5, -0.3]];
  const sizes: Vec[] = [[0.24, 0.24, 0.24], [0.3, 0.16, 0.24], [0.26, 0.2, 0.2], [0.2, 0.28, 0.2], [0.2, 0.14, 0.2]];
  return {
    boxes: [box(0, 0, 0, 0.32, 0.32, 0.32, { tone: -0.3, density: 1.5 }), ...ends.map((at, i) => ({ at, size: sizes[i] }))],
    pipes: ends.map((end, i) => {
      const at = (t: number): Vec => [end[0] * t, end[1] * t, end[2] * t];
      return i % 2 ? { from: at(0.36), to: at(0.8) } : { from: at(0.8), to: at(0.36) };
    }),
    rotate: [0.36, -0.55],
  };
}

function automation(): Shape {
  /* Una línea que entrega piezas idénticas: entran sueltas y salen armadas. */
  const boxes = [
    box(0, -0.2, 0, 1.24, 0.07, 0.34, { tone: 0.05 }),
    box(0, 0.04, -0.2, 0.3, 0.52, 0.06, { tone: -0.2 }),
    box(0, 0.34, 0, 0.3, 0.1, 0.46, { tone: -0.32, density: 1.4 }),
    box(-0.44, -0.33, 0, 0.07, 0.2, 0.28),
    box(0.44, -0.33, 0, 0.07, 0.2, 0.28),
  ];
  for (const x of [-0.5, -0.26, 0.02, 0.28, 0.51]) boxes.push(box(x, x < 0 ? -0.12 : -0.075, 0, x < 0 ? 0.11 : 0.18, x < 0 ? 0.09 : 0.18, x < 0 ? 0.11 : 0.18, { tone: x < 0 ? 0.1 : -0.15, density: 1.6 }));
  return {
    boxes,
    pipes: [
      { from: [-0.62, -0.13, 0.13], to: [0.62, -0.13, 0.13], radius: 0.012, share: 1 },
      { from: [0, 0.3, 0.02], to: [0, -0.04, 0.02], radius: 0.05, share: 1.6 },
    ],
    rotate: [0.36, -0.5],
  };
}

function cloud(): Shape {
  const boxes: Box[] = [];
  for (let i = 0; i < 3; i++) {
    boxes.push(box(0, -0.18 - i * 0.16, 0, 0.62, 0.1, 0.42, { tone: -0.06 * i }));
    boxes.push(box(-0.2, -0.18 - i * 0.16, 0.215, 0.12, 0.035, 0.01, { tone: -0.35, density: 3 }));
  }
  return {
    boxes,
    balls: [
      { at: [-0.3, 0.2, 0], radius: 0.19 }, { at: [-0.06, 0.34, 0], radius: 0.25 },
      { at: [0.23, 0.26, 0.02], radius: 0.2 }, { at: [0.43, 0.16, 0], radius: 0.13 }, { at: [0.05, 0.16, 0.08], radius: 0.18 },
    ],
    pipes: [-0.18, 0, 0.18].map((x) => ({ from: [x, -0.13, 0.05], to: [x, 0.14, 0.05], radius: 0.012, share: 0.5 })),
    rotate: [0.24, -0.45],
  };
}

function data(): Shape {
  /* Red por capas. Las señales avanzan en un solo sentido. */
  const layers = [[-0.52, 3], [-0.18, 5], [0.18, 5], [0.52, 2]] as const;
  const balls: { at: Vec; radius: number }[] = [];
  const pipes: Pipe[] = [];
  let previous: Vec[] = [];
  for (const [x, count] of layers) {
    const current: Vec[] = Array.from({ length: count }, (_, i) =>
      [x, (i - (count - 1) / 2) * -0.215, (i % 2 ? 0.13 : -0.13)] as const);
    current.forEach((at) => balls.push({ at, radius: count === 2 ? 0.085 : 0.062 }));
    previous.forEach((from, a) => current.forEach((to, b) => {
      if ((a * 2 + b) % 3 !== 1) pipes.push({ from, to, radius: 0.005, share: 1 });
    }));
    previous = current;
  }
  return { balls, pipes, rotate: [0.12, -0.42] };
}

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
  return { boxes, rotate: TURN, scatter: 0.07, night: true, grain: 1.12 };
}

function studio(): Shape {
  /* Tres piezas alrededor de un trabajo común. */
  const at: Vec[] = [[-0.42, 0.18, 0.05], [0.42, 0.22, -0.08], [0.02, -0.36, 0.14]];
  return {
    balls: [...at.map((p) => ({ at: p, radius: 0.2 })), { at: [0, 0.02, 0], radius: 0.1 }],
    pipes: at.flatMap((from) => [{ from, to: [0, 0.02, 0] as Vec, radius: 0.014, share: 1 }, { from: [0, 0.02, 0] as Vec, to: from, radius: 0.014, share: 1 }]),
    rotate: [0.1, -0.3],
  };
}

const CATALOG: Partial<Record<ShapeName, () => Shape>> = {
  software, devices, integrations, automation, cloud, data,
  design: () => ({ boxes: SYSTEM.map((b) => ({ ...b, density: 0 })), rotate: TURN, night: true }),
  development,
  delivery: () => ({ boxes: SYSTEM, rotate: TURN, night: true, grain: 1.28 }),
  studio,
};

/* ── Muestreo ──────────────────────────────────────────────────────────── */

const LIGHT: Vec = [-0.46, 0.66, 0.59];

function fill(name: ShapeName, shape: Shape, total: number, nodes: number, keep: Keep, place: Float32Array, flow: Float32Array, base: number) {
  const random = createRandom(0x51 + SHAPES.indexOf(name) * 977);
  const [pitch, yaw] = shape.rotate ?? [0, 0];
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const turn = (x: number, y: number, z: number): Vec => {
    const tx = x * cy + z * sy;
    const tz = -x * sy + z * cy;
    return [tx, y * cp - tz * sp, y * sp + tz * cp];
  };
  /* Dirección hacia la cámara en el espacio de la forma. */
  const toCamera: Vec = [-sy * cp, sp, cy * cp];
  const boxes = shape.boxes ?? [];
  const balls = shape.balls ?? [];
  const pipes = shape.pipes ?? [];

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
    for (let i = 0; i < balls.length; i++) {
      if (-1 - i === self) continue;
      const { at, radius } = balls[i];
      const d: Vec = [at[0] - p[0], at[1] - p[1], at[2] - p[2]];
      const along = d[0] * toCamera[0] + d[1] * toCamera[1] + d[2] * toCamera[2];
      const off = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - along * along;
      if (along > 0 && off < radius * radius * 0.96) return true;
    }
    return false;
  };

  let cursor = 0;
  const put = (p: Vec, tone: number, dir: Vec, scale: number) => {
    const i = (base + cursor++) * 4;
    const q = turn(...p), d = turn(...dir);
    place[i] = q[0]; place[i + 1] = q[1]; place[i + 2] = q[2]; place[i + 3] = Math.min(1, Math.max(0, tone));
    flow[i] = d[0]; flow[i + 1] = d[1]; flow[i + 2] = d[2]; flow[i + 3] = scale;
  };
  const still: Vec = [0, 0, 0];
  const toneOf = (n: Vec) => {
    const [x, y, z] = turn(...n);
    return 0.1 + 0.86 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
  };
  /* Sobre blanco la luz es papel: menos grano. Sobre morado, al revés. */
  const inkOf = (tone: number) => shape.night ? 0.3 + tone * 1.2 : 1.5 - tone * 1.15;

  /* Superficies con su área, para repartir el grano de forma uniforme. */
  type Face = { area: number; sample: () => { p: Vec; n: Vec; tone: number; self: number } };
  const faces: Face[] = [];
  const edges: { length: number; a: Vec; b: Vec; self: number; tone: number }[] = [];
  boxes.forEach(({ at, size, tone = 0, density = 1, edges: lined = true }, self) => {
    for (let a = 0; a < 3; a++) {
      const side = Math.sign(toCamera[a]) || 1;
      const b = (a + 1) % 3, c = (a + 2) % 3;
      const n = [0, 0, 0]; n[a] = side;
      if (density > 0) faces.push({
        area: size[b] * size[c] * density * inkOf(toneOf(n as unknown as Vec) + tone) * (0.35 + 0.65 * Math.abs(toCamera[a])),
        sample: () => {
          const p = [0, 0, 0];
          p[a] = at[a] + side * size[a] / 2;
          p[b] = at[b] + (random() - 0.5) * size[b];
          p[c] = at[c] + (random() - 0.5) * size[c];
          return { p: p as unknown as Vec, n: n as unknown as Vec, tone, self };
        },
      });
      if (!lined) continue;
      /* Aristas paralelas a `a`. En el plano se dibujan todas; en una pieza
         sólida, solo las tres que ve la cámara. */
      for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
        if (density > 0 && sb !== Math.sign(toCamera[b]) && sc !== Math.sign(toCamera[c])) continue;
        const from = [0, 0, 0], to = [0, 0, 0];
        from[a] = at[a] - size[a] / 2; to[a] = at[a] + size[a] / 2;
        from[b] = to[b] = at[b] + sb * size[b] / 2;
        from[c] = to[c] = at[c] + sc * size[c] / 2;
        edges.push({ length: size[a], a: from as unknown as Vec, b: to as unknown as Vec, self: density > 0 ? self : NaN, tone: tone - 0.2 });
      }
    }
  });
  balls.forEach(({ at, radius }, i) => faces.push({
    area: radius * radius * 7,
    sample: () => {
      let n: Vec;
      do {
        const z = random() * 2 - 1, t = random() * Math.PI * 2, r = Math.sqrt(1 - z * z);
        n = [r * Math.cos(t), z, r * Math.sin(t)];
      } while (n[0] * toCamera[0] + n[1] * toCamera[1] + n[2] * toCamera[2] < -0.05 || random() * 1.5 > inkOf(toneOf(n)));
      return { p: [at[0] + n[0] * radius, at[1] + n[1] * radius, at[2] + n[2] * radius], n, tone: 0, self: -1 - i };
    },
  }));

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
  const nextPipe = pipes.length ? pick(pipes, (p) => (p.share ?? 1) * Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1], p.to[2] - p.from[2])) : null;
  const pipeShare = nextPipe ? (balls.length && !boxes.length ? 0.3 : 0.16) : 0;

  const pipePoint = (scale: number) => {
    const { from, to, radius = 0.014 } = nextPipe!();
    const t = random() * Math.PI * 2, r = radius * Math.sqrt(random());
    put([from[0] + Math.cos(t) * r, from[1] + Math.sin(t) * r, from[2] + Math.sin(t * 2) * r],
      0.22 + random() * 0.3, [to[0] - from[0], to[1] - from[1], to[2] - from[2]], scale);
  };
  const facePoint = (scale: number) => {
    for (let tries = 0; ; tries++) {
      const { p, n, tone, self } = nextFace!().sample();
      if (tries < 12 && hidden(p, self)) continue;
      const s = shape.scatter && random() < 0.16 ? shape.scatter : 0;
      put([p[0] + (random() - 0.5) * s * 4, p[1] + random() * s * 5, p[2] + (random() - 0.5) * s * 4], toneOf(n) + tone, still, scale);
      return;
    }
  };
  const edgePoint = (scale: number) => {
    for (let tries = 0; ; tries++) {
      const { a, b, self, tone } = nextEdge!();
      const t = random();
      const p: Vec = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      if (tries < 12 && !Number.isNaN(self) && hidden(p, self)) continue;
      put(p, shape.night ? 0.95 : 0.16 + tone * 0.4, still, scale);
      return;
    }
  };

  for (let i = 0; i < total; i++) {
    if (!keep(i)) { cursor++; continue; }
    const node = i < nodes;
    const grain = (node ? 0.62 + random() * 0.3 : 0.34 + random() * 0.26) * (shape.grain ?? 1);
    if (nextPipe && random() < pipeShare) pipePoint(node ? 0.85 + random() * 0.4 : grain);
    else if (nextEdge && (node || !nextFace)) edgePoint(nextFace ? grain : grain * (node ? 1.1 : 0.9));
    else if (nextFace) facePoint(grain);
  }
}

/* Descubrimiento: un hilo enredado y materia suelta alrededor. */
function fillDiscovery(total: number, nodes: number, place: Float32Array, flow: Float32Array, base: number) {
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
    const k = (base + i) * 4;
    for (let axis = 0; axis < 3; axis++) place[k + axis] = p[axis] * (loose ? 1.12 : 1) + (random() + random() - 1) * spread;
    place[k + 3] = loose ? 0.15 + random() * 0.4 : 0.42 + 0.9 * (p[2] + 0.3) + random() * 0.15;
    flow[k + 3] = i < nodes ? 0.7 + random() * 0.35 : 0.34 + random() * 0.3;
  }
}

/* El símbolo de la marca, muestreado del alfa del logo original. */
function fillMark(image: ImageData | null, total: number, nodes: number, place: Float32Array, flow: Float32Array, base: number) {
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
    const k = (base + i) * 4;
    if (source.length) {
      const j = Math.floor(random() * source.length / 2) * 2;
      place[k] = (source[j] + random() - image!.width / 2) / size * 1.2;
      place[k + 1] = -(source[j + 1] + random() - image!.height / 2) / size * 1.2;
      place[k + 2] = (random() - 0.5) * 0.09;
    }
    place[k + 3] = 0.45 + random() * 0.4;
    flow[k + 3] = i < nodes ? 0.6 + random() * 0.25 : 0.34 + random() * 0.24;
  }
}

/* Cada forma se calcula por separado: el escenario reparte el trabajo en
   momentos libres para no bloquear la página. */
export function createShapes(total: number, nodes: number, keep: Keep) {
  const height = Math.ceil(total / TEXTURE_WIDTH);
  const layer = TEXTURE_WIDTH * height;
  const place = new Float32Array(layer * 4 * SHAPES.length);
  const flow = new Float32Array(layer * 4 * SHAPES.length);
  const build = (index: number, mark: ImageData | null) => {
    const name = SHAPES[index];
    const base = layer * index;
    if (name === "discovery") fillDiscovery(total, nodes, place, flow, base);
    else if (name === "mark") fillMark(mark, total, nodes, place, flow, base);
    else if (CATALOG[name]) fill(name, CATALOG[name](), total, nodes, keep, place, flow, base);
  };
  return { place, flow, height, build };
}
