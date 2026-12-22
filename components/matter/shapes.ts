/* Formas en las que se reorganiza la materia del cerebro.

   El grano va en trama: hileras regulares en las aristas y retícula en las
   caras, con cuentas mayores donde hay más luz. Al azar, a este tamaño, se
   funde en ruido y la figura parece desenfocada.

   Se guardan dos texturas por forma:
   - `place`: posición (xyz) y tono, de 0 (sombra) a 1 (luz).
   - `grains`: diámetro del grano; 0 si la forma no lo necesita.
   Solo se colocan los puntos que ve la cámara: los discos no escriben
   profundidad y los tapados se verían a través. */

export const TEXTURE_WIDTH = 512;

type Keep = (index: number) => boolean;
type Vec = readonly [number, number, number];
/* `wire`: solo aristas, no tapa. `plate`: tapa, pero no se dibuja. */
type Box = { at: Vec; size: Vec; tone?: number; kind?: "wire" | "plate" };
type Line = { from: Vec; to: Vec; tone?: number; gap?: number };
type Shape = {
  boxes: Box[]; lines?: Line[]; rotate: readonly [number, number];
  /* Sobre fondo claro el grano es tinta: la sombra lleva más. */
  ink?: boolean;
  scale?: number;
};
type Bead = { at: Vec; tone: number; size: number };
type Cloud = { lines: Bead[]; faces: Bead[] };

export const SHAPES = [
  "brain", "discovery", "design", "development", "delivery", "mark", "wave",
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

/* La pantalla que se dibuja en Diseño es la que funciona en Entrega.
   Rectángulos centrados: x, y, ancho y alto. */
type Rect = readonly [number, number, number, number];
const SCREEN = { w: 1.2, h: 0.84 };
const HEADER: Rect = [0, 0.345, 1.1, 0.07];
const SIDEBAR: Rect = [-0.45, -0.055, 0.2, 0.63];
const CARDS: Rect[] = [[-0.175, 0.17, 0.25, 0.18], [0.115, 0.17, 0.25, 0.18], [0.405, 0.17, 0.25, 0.18]];
const CHART: Rect = [0.115, -0.165, 0.83, 0.41];
const BARS: Rect[] = [0.1, 0.16, 0.13, 0.22, 0.19, 0.28, 0.33].map((h, i) => [-0.215 + i * 0.11, -0.335 + h / 2, 0.066, h]);

/* Tres láminas: la pantalla, los módulos que la sostienen y sus datos. */
function design(): Shape {
  const boxes: Box[] = [], lines: Line[] = [];
  const outline = ([x, y, w, h]: Rect, level: number, tone = 0.3) => {
    const at = (sx: number, sy: number): Vec => [x + (sx * w) / 2, level, -(y + (sy * h) / 2)];
    const corners = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
    corners.forEach((from, i) => lines.push({ from, to: corners[(i + 1) % 4], tone }));
  };
  const path = (level: number, ...points: [number, number][]) => {
    for (let i = 1; i < points.length; i++) lines.push({
      from: [points[i - 1][0], level, -points[i - 1][1]], to: [points[i][0], level, -points[i][1]], tone: 0.55, gap: 1.9,
    });
  };
  const levels = [0.38, 0, -0.38];
  for (const level of levels) {
    boxes.push(box(0, level - 0.006, 0, SCREEN.w, 0.01, SCREEN.h, { kind: "plate" }));
    outline([0, 0, SCREEN.w, SCREEN.h], level, 0.05);
  }
  [HEADER, SIDEBAR, ...CARDS, CHART].forEach((rect) => outline(rect, levels[0]));
  BARS.forEach((rect) => outline(rect, levels[0], 0.6));
  const modules: Rect[] = [[-0.4, -0.27, 0.24, 0.17], [0, -0.27, 0.24, 0.17], [0.4, -0.27, 0.24, 0.17], [0.4, 0.02, 0.24, 0.17], [-0.2, 0.02, 0.24, 0.17]];
  modules.forEach((rect) => outline(rect, levels[1]));
  path(levels[1], [-0.28, -0.27], [-0.12, -0.27]);
  path(levels[1], [0.12, -0.27], [0.28, -0.27]);
  path(levels[1], [0.4, -0.185], [0.4, -0.065]);
  path(levels[1], [-0.08, 0.02], [0, 0.02], [0, -0.185]);
  outline([0, 0, 1.08, 0.72], levels[2]);
  for (let i = 1; i < 6; i++) path(levels[2], [-0.54, -0.36 + i * 0.12], [0.54, -0.36 + i * 0.12]);
  for (const x of [-0.3, 0.02, 0.3]) path(levels[2], [x, -0.36], [x, 0.36]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) lines.push({
    from: [x * SCREEN.w / 2, levels[0], z * SCREEN.h / 2], to: [x * SCREEN.w / 2, levels[2], z * SCREEN.h / 2], tone: 0.7, gap: 2.6,
  });
  return { boxes, lines, rotate: [0.44, -0.66], ink: true, scale: 0.94 };
}

/* Piezas ya montadas y, encima, las que faltan: todavía en alambre. */
function development(): Shape {
  return {
    rotate: [0.46, -0.72],
    boxes: [
      box(0, -0.42, 0, 0.98, 0.07, 0.98),
      box(-0.22, -0.2, -0.17, 0.44, 0.34, 0.48),
      box(0.26, -0.27, -0.17, 0.36, 0.2, 0.48),
      box(-0.02, -0.29, 0.29, 0.82, 0.16, 0.28),
      box(-0.22, 0.12, -0.17, 0.3, 0.26, 0.32),
      box(0.27, 0.1, -0.17, 0.26, 0.2, 0.32, { kind: "wire" }),
      box(-0.22, 0.47, -0.17, 0.3, 0.24, 0.32, { kind: "wire" }),
    ],
  };
}

function delivery(): Shape {
  const raise = ([x, y, w, h]: Rect, base: number, depth: number, tone: number) => box(x, y, base + depth / 2, w, h, depth, { tone });
  const phone = (y: number, h: number, tone: number) => box(0.62, y, 0.335, 0.2, h, 0.03, { tone });
  return {
    rotate: [0.2, -0.5],
    scale: 1.06,
    ink: true,
    boxes: [
      box(0, 0, 0, SCREEN.w, SCREEN.h, 0.06, { tone: 0.2 }),
      raise(HEADER, 0.03, 0.04, -0.45),
      raise(SIDEBAR, 0.03, 0.04, -0.12),
      ...CARDS.map((rect, i) => raise(rect, 0.03, 0.07, i === 1 ? -0.6 : -0.25)),
      raise(CHART, 0.03, 0.02, 0.05),
      ...BARS.map((rect, i) => raise(rect, 0.05, 0.08, i === BARS.length - 1 ? -0.75 : -0.4)),
      box(0.62, -0.27, 0.3, 0.27, 0.54, 0.04, { tone: 0.2 }),
      phone(-0.08, 0.07, -0.55), phone(-0.21, 0.13, -0.2), phone(-0.34, 0.07, -0.2), phone(-0.45, 0.07, -0.2),
    ],
  };
}

const CATALOG: Partial<Record<ShapeName, () => Shape>> = { design, development, delivery };

/* ── Trama ─────────────────────────────────────────────────────────────── */

/* Distancia de la cámara al centro de la forma, la misma que en `stage.ts`. */
const CAMERA = 3.25;
const LIGHT: Vec = [-0.46, 0.66, 0.59];
const lightOn = ([x, y, z]: Vec) => 0.1 + 0.86 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function solid(shape: Shape, pitch: number): Cloud {
  const [tilt, yaw] = shape.rotate;
  const scale = shape.scale ?? 1;
  const cp = Math.cos(tilt), sp = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const turn = ([x, y, z]: Vec): Vec => {
    const tz = -x * sy + z * cy;
    return [(x * cy + z * sy) * scale, (y * cp - tz * sp) * scale, (y * sp + tz * cp) * scale];
  };
  /* La cámara, en el espacio de la forma. */
  const eye: Vec = [(-sy * cp * CAMERA) / scale, (sp * CAMERA) / scale, (cy * cp * CAMERA) / scale];
  const solids = shape.boxes.filter(({ kind }) => kind !== "wire");
  const hidden = (p: Vec) => solids.some(({ at, size }) => {
    let near = 0.004, far = Infinity;
    for (let a = 0; a < 3; a++) {
      const d = (eye[a] - p[a]) / CAMERA || 1e-5;
      const t0 = (at[a] - size[a] / 2 - p[a]) / d, t1 = (at[a] + size[a] / 2 - p[a]) / d;
      near = Math.max(near, Math.min(t0, t1));
      far = Math.min(far, Math.max(t0, t1));
    }
    return far - near > 1e-4;
  });

  const cloud: Cloud = { lines: [], faces: [] };
  const row = ({ from, to, tone = 0.95, gap = 1 }: Line, thick = 0.92) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const steps = Math.max(1, Math.round(length / (pitch * 0.92 * gap)));
    for (let i = 0; i <= steps; i++) {
      const p = mix(from, to, i / steps);
      if (!hidden(p)) cloud.lines.push({ at: turn(p), tone, size: pitch * thick });
    }
  };
  shape.lines?.forEach((line) => row(line, line.gap ? 0.66 : 0.86));

  shape.boxes.forEach(({ at, size, tone = 0, kind }) => {
    if (kind === "plate") return;
    const facing = eye.map((e, a) => Math.sign(e - at[a]) || 1);
    for (let a = 0; a < 3; a++) {
      const side = facing[a];
      const b = (a + 1) % 3, c = (a + 2) % 3;
      if (!kind) {
        const normal = [0, 0, 0];
        normal[a] = side;
        const lit = Math.min(1, Math.max(0, lightOn(turn(normal as unknown as Vec)) + tone));
        const bead = pitch * (shape.ink ? 0.9 - 0.46 * lit : 0.3 + 0.62 * lit);
        const columns = Math.max(1, Math.round(size[b] / pitch) - 1), rows = Math.max(1, Math.round(size[c] / pitch) - 1);
        for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
          const p = [0, 0, 0];
          p[a] = at[a] + (side * size[a]) / 2;
          p[b] = at[b] + ((i + 1) / (columns + 1) - 0.5) * size[b];
          p[c] = at[c] + ((j + 1) / (rows + 1) - 0.5) * size[c];
          if (!hidden(p as unknown as Vec)) cloud.faces.push({ at: turn(p as unknown as Vec), tone: lit, size: bead });
        }
      }
      /* Aristas paralelas a `a`. En alambre se dibujan todas; en una pieza
         sólida, las que ve la cámara. */
      for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
        if (!kind && sb !== facing[b] && sc !== facing[c]) continue;
        const from = [0, 0, 0], to = [0, 0, 0];
        from[a] = at[a] - size[a] / 2;
        to[a] = at[a] + size[a] / 2;
        from[b] = to[b] = at[b] + (sb * size[b]) / 2;
        from[c] = to[c] = at[c] + (sc * size[c]) / 2;
        row({ from: from as unknown as Vec, to: to as unknown as Vec, tone: shape.ink ? 0.08 : 0.95, gap: kind ? 1.5 : 1 }, kind ? 0.8 : 0.92);
      }
    }
  });
  return cloud;
}

/* Descubrimiento: un cordón enredado que pasa por delante y por detrás de sí
   mismo, y algunas ideas sueltas alrededor. */
function tangle(pitch: number): Cloud {
  const random = createRandom(0x77);
  const thread = (t: number): Vec => {
    const a = t * Math.PI * 2;
    return [
      0.4 * Math.sin(5 * a + 0.4) + 0.19 * Math.sin(11 * a),
      0.34 * Math.cos(7 * a) + 0.15 * Math.sin(13 * a + 1.1),
      0.34 * Math.sin(8 * a + 2) + 0.1 * Math.cos(3 * a),
    ];
  };
  /* Puntos a distancia regular a lo largo del cordón. */
  const spine: Vec[] = [];
  let previous = thread(0), travelled = 0;
  for (let i = 1; i <= 40000; i++) {
    const p = thread(i / 40000);
    travelled += Math.hypot(p[0] - previous[0], p[1] - previous[1], p[2] - previous[2]);
    previous = p;
    if (travelled >= pitch) {
      spine.push(p);
      travelled = 0;
    }
  }
  /* Separación entre dos puntos tal como la ve la cámara. */
  const apart = (a: Vec, b: Vec) => {
    const k = (CAMERA - b[2]) / (CAMERA - a[2]);
    return Math.hypot(a[0] * k - b[0], a[1] * k - b[1]);
  };
  const radius = 0.021 + pitch * 0.2;
  const around = Math.round((Math.PI * 2 * radius) / pitch);
  const count = spine.length;
  const cloud: Cloud = { lines: [], faces: [] };
  spine.forEach((p, i) => {
    const q = spine[(i + 1) % count];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1;
    const along: Vec = [(q[0] - p[0]) / length, (q[1] - p[1]) / length, (q[2] - p[2]) / length];
    /* Base perpendicular con `side` en el plano de la pantalla. */
    const flat = Math.hypot(along[0], along[1]) || 1;
    const side: Vec = [-along[1] / flat, along[0] / flat, 0];
    const up: Vec = [along[1] * side[2] - along[2] * side[1], along[2] * side[0] - along[0] * side[2], along[0] * side[1] - along[1] * side[0]];
    /* Tramos que pasan por delante de este. */
    const above: [Vec, number][] = [];
    for (let j = 0; j < count; j += 2) {
      const o = spine[j];
      if (o[2] - p[2] < radius || apart(o, p) > radius * 3.2) continue;
      /* Entre cordones queda una rendija; en la curva de uno mismo, no. */
      const near = Math.min(Math.abs(i - j), count - Math.abs(i - j)) * pitch < 0.3;
      above.push([o, radius * (near ? 0.92 : 1.36)]);
    }
    for (let k = 0; k < around; k++) {
      const angle = ((k + (i % 2) / 2) / around) * Math.PI * 2;
      const c = Math.cos(angle), s = Math.sin(angle);
      const n: Vec = [side[0] * c + up[0] * s, side[1] * c + up[1] * s, side[2] * c + up[2] * s];
      if (n[2] < 0.12) continue;
      const at: Vec = [p[0] + n[0] * radius, p[1] + n[1] * radius, p[2] + n[2] * radius];
      if (above.some(([o, limit]) => apart(o, at) < limit)) continue;
      const depth = Math.min(1, Math.max(0, (p[2] + 0.42) / 0.84));
      const tone = lightOn(n) * (0.35 + 0.75 * depth);
      (n[2] > 0.8 ? cloud.lines : cloud.faces).push({ at, tone, size: pitch * (0.5 + 0.44 * Math.min(1, tone)) });
    }
  });
  for (let i = 0; i < 64; i++) {
    const angle = random() * Math.PI * 2, reach = 0.5 + random() * 0.24;
    cloud.lines.push({ at: [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.92, random() * 0.4 - 0.2], tone: 0.4 + random() * 0.6, size: pitch * (0.6 + random() * 0.9) });
  }
  return cloud;
}

/* El símbolo de la marca, en trama sobre el alfa del logo original. */
function symbol(image: ImageData | null, pitch: number): Cloud {
  const cloud: Cloud = { lines: [], faces: [] };
  if (!image) return cloud;
  const { width, height, data: pixels } = image;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 127;
  const unit = 1.2 / Math.max(width, height);
  const place = (x: number, y: number): Vec => [(x - width / 2) * unit, -(y - height / 2) * unit, 0];
  const cells = new Map<string, [number, number][]>();
  const gap = pitch / unit;
  const key = (x: number, y: number) => `${Math.floor(x / gap)},${Math.floor(y / gap)}`;
  const crowded = (x: number, y: number, limit: number) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++)
      if (cells.get(key(x + i * gap, y + j * gap))?.some(([a, b]) => Math.hypot(a - x, b - y) < limit)) return true;
    return false;
  };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!inside(x, y) || (inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) continue;
    if (crowded(x, y, gap * 0.82)) continue;
    cells.set(key(x, y), [...(cells.get(key(x, y)) ?? []), [x, y]]);
    cloud.lines.push({ at: place(x, y), tone: 0.95, size: pitch * 0.86 });
  }
  for (let row = 0; row * gap * 0.866 < height; row++) for (let x = (row % 2) * gap * 0.5; x < width; x += gap) {
    const y = row * gap * 0.866;
    if (inside(x, y) && !crowded(x, y, gap * 0.8)) cloud.faces.push({ at: place(x, y), tone: 0.72, size: pitch * 0.74 });
  }
  return cloud;
}

/* Cinta de hilos para Estudio. El shader la ondula (`ribbon`): aquí solo va la
   posición a lo largo y el hilo al que pertenece cada grano. */
function wave(light: boolean): Cloud {
  const reach = light ? 1.15 : 2.7, threads = light ? 26 : 46, gap = light ? 0.0125 : 0.0088;
  const cloud: Cloud = { lines: [], faces: [] };
  for (let i = 0; i < threads; i++) {
    const across = i / (threads - 1);
    const strong = i % 9 === 0;
    for (let x = -reach; x < reach; x += gap) (strong ? cloud.lines : cloud.faces).push({
      at: [x, across, 0], tone: 0.26 + 0.66 * across, size: (light ? 0.0105 : 0.0068) * (strong ? 1.3 : 1),
    });
  }
  return cloud;
}

export function layerHeight(total: number) {
  return Math.ceil(total / TEXTURE_WIDTH);
}

/* `light`: equipos táctiles, con menos granos y pantallas más pequeñas. */
export function buildShape(index: number, total: number, nodes: number, keep: Keep, mark: ImageData | null, light: boolean) {
  const layer = TEXTURE_WIDTH * layerHeight(total);
  const place = new Float32Array(layer * 4);
  const grains = new Float32Array(layer);
  const name = SHAPES[index];
  const random = createRandom(0x51 + index * 977);
  const shuffle = <T,>(items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };
  const drawn = Array.from({ length: total }, (_, i) => i).filter(keep);
  const weave = (pitch: number) => name === "discovery" ? tangle(pitch) : name === "mark" ? symbol(mark, pitch * 1.25) : name === "wave" ? wave(light) : solid(CATALOG[name]!(), pitch);
  let pitch = light ? 0.0195 : 0.0128;
  let cloud = weave(pitch);
  while (cloud.lines.length + cloud.faces.length > drawn.length) cloud = weave((pitch *= 1.08));

  /* Las aristas se llevan los nodos, que tienen brillo propio. */
  const beads = [...shuffle(cloud.lines), ...shuffle(cloud.faces)];
  const slots = [...shuffle(drawn.filter((i) => i < nodes)), ...shuffle(drawn.filter((i) => i >= nodes))];
  slots.forEach((slot, i) => {
    /* Los que sobran esperan invisibles junto a otro grano. */
    const bead = beads[i] ?? beads[Math.floor(random() * beads.length)];
    if (!bead) return;
    place.set([...bead.at, bead.tone], slot * 4);
    grains[slot] = i < beads.length ? bead.size : 0;
  });
  return { place, grains };
}
