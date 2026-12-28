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
/* Silueta plana con grosor: contorno en sentido antihorario. */
type Slab = { outline: readonly (readonly [number, number])[]; z: number; depth: number; tone?: number };
type Shape = {
  boxes: Box[]; lines?: Line[]; slabs?: Slab[];
  /* Inclinación, giro y ladeo; y centro, en el espacio de la cámara. */
  rotate: readonly [number, number, number?]; at?: Vec;
  /* Sobre fondo claro el grano es tinta: la sombra lleva más. */
  ink?: boolean;
  scale?: number;
};
type Bead = { at: Vec; tone: number; size: number };
type Cloud = { lines: Bead[]; faces: Bead[] };

export const SHAPES = [
  "brain", "discovery", "design", "development", "delivery", "wave", "loose",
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

/* Descubrimiento es una conversación. Un globo pregunta y otro responde con
   una lista; al lado, los papeles que trae el cliente. `loose` lo deja todo
   suelto y `discovery` lo junta: son las mismas piezas en otro sitio. */
type Pose = readonly [x: number, y: number, z: number, tilt: number, yaw: number, roll: number];
type Piece = Pick<Shape, "boxes" | "lines" | "slabs">;
type Flat = readonly [number, number];

const arc = (x: number, y: number, r: number, from: number, to: number, steps: number): Flat[] => Array.from({ length: steps + 1 }, (_, i) => {
  const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r];
});
/* Trazo grueso: el contorno que rodea una línea. */
function stroke(path: Flat[], width: number): Flat[] {
  const side = (k: number) => path.map(([x, y], i): Flat => {
    const [ax, ay] = path[Math.max(0, i - 1)], [bx, by] = path[Math.min(path.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    return [x + ((by - ay) / length) * k, y - ((bx - ax) / length) * k];
  });
  return [...side(width / 2), ...side(-width / 2).reverse()];
}
/* Globo de diálogo con la punta abajo, a un lado. */
function balloon(w: number, h: number, side: 1 | -1): Flat[] {
  const r = 0.11, x = w / 2, y = h / 2;
  const outline: Flat[] = [
    ...arc(-x + r, -y + r, r, 180, 270, 6), [-x + 0.02, -y - 0.15], [-x + r + 0.16, -y],
    ...arc(x - r, -y + r, r, 270, 360, 6), ...arc(x - r, y - r, r, 0, 90, 6), ...arc(-x + r, y - r, r, 90, 180, 6),
  ];
  return side < 0 ? outline : outline.map(([px, py]): Flat => [-px, py]).reverse();
}

const THICK = 0.09;
const question: Piece = {
  boxes: [],
  slabs: [
    { outline: balloon(0.78, 0.56, -1), z: 0, depth: THICK, tone: -0.22 },
    { outline: stroke([...arc(0, 0.095, 0.098, 172, -48, 14), [0.012, -0.015], [0, -0.085]], 0.062), z: THICK / 2 + 0.03, depth: 0.06, tone: 0.5 },
    { outline: arc(0, -0.17, 0.036, 0, 345, 12), z: THICK / 2 + 0.03, depth: 0.06, tone: 0.5 },
  ],
};
const answer: Piece = { boxes: [], slabs: [{ outline: balloon(0.78, 0.6, 1), z: 0, depth: THICK, tone: -0.22 }] };
/* Un punto acordado: visto y línea. */
const point: Piece = {
  boxes: [
    box(0, 0, 0, 0.62, 0.135, 0.04, { tone: 0.02 }),
    box(0.075, 0.018, 0.03, 0.36, 0.032, 0.02, { tone: 0.5 }),
    box(0.015, -0.032, 0.03, 0.24, 0.022, 0.02, { tone: 0.3 }),
  ],
  slabs: [{ outline: stroke([[-0.262, 0.002], [-0.228, -0.034], [-0.158, 0.042]], 0.03), z: 0.037, depth: 0.034, tone: 0.5 }],
};
const CELL = { w: 0.16, h: 0.075 };
const sheet: Piece = {
  boxes: [
    box(0, 0, 0, 0.5, 0.36, 0.05, { tone: -0.2 }),
    box(0, 0.142, 0.036, 0.46, 0.045, 0.022, { tone: 0.4 }),
    ...([[-1, 0], [0, 1], [1, 0], [1, 2], [-1, 2]] as const).map(([c, r]) => box(c * CELL.w * 0.95, 0.07 - r * CELL.h, 0.032, CELL.w * 0.8, CELL.h * 0.7, 0.014, { tone: 0.15 })),
  ],
};
const bill: Piece = {
  boxes: [
    box(0, 0, 0, 0.32, 0.42, 0.035, { tone: -0.12 }),
    box(-0.08, 0.15, 0.026, 0.1, 0.055, 0.018, { tone: 0.4 }),
    box(0.065, -0.15, 0.026, 0.14, 0.055, 0.018, { tone: 0.4 }),
  ],
  lines: [0.07, 0.02, -0.03, -0.08].map((y): Line => ({ from: [-0.12, y, 0.019], to: [0.12, y, 0.019], tone: 0.8, gap: 1.05 })),
};

const within = (parent: Pose, x: number, y: number, z: number): Pose => [...place([x, y, z], parent), parent[3], parent[4], parent[5]];
const ASK: Pose = [-0.25, 0.36, -0.08, 0.16, 0.36, 0];
const REPLY: Pose = [0.25, -0.27, 0.16, 0.16, -0.36, 0];
/* Pieza, postura suelta y postura junta. */
const DESK: () => readonly (readonly [Piece, Pose, Pose])[] = () => [
  [question, [-0.22, 0.31, 0.02, 0.1, 0.42, 0.28], ASK],
  [answer, [0.38, -0.27, -0.24, -0.24, -0.6, -0.46], REPLY],
  [point, [0.42, 0.5, 0.06, 0.35, -0.55, -0.34], within(REPLY, 0, 0.175, 0.066)],
  [point, [-0.4, -0.25, 0.14, -0.3, 0.5, 0.42], within(REPLY, 0, 0, 0.066)],
  [point, [0.02, -0.6, 0.1, 0.3, 0.45, -0.16], within(REPLY, 0, -0.175, 0.066)],
  [sheet, [0.52, 0.17, -0.34, 0.3, -0.5, 0.36], [0.46, 0.34, -0.34, 0.16, -0.36, 0.08]],
  [bill, [-0.54, -0.52, -0.16, 0.2, 0.6, -0.4], [-0.45, -0.32, -0.12, 0.16, 0.36, 0.06]],
];

const CATALOG: Partial<Record<ShapeName, () => Shape>> = { design, development, delivery };

/* ── Trama ─────────────────────────────────────────────────────────────── */

/* Distancia de la cámara al centro de la forma, la misma que en `stage.ts`. */
const CAMERA = 3.25;
const LIGHT: Vec = [-0.46, 0.66, 0.59];
const lightOn = ([x, y, z]: Vec) => 0.1 + 0.86 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* Lleva un punto de la pieza al espacio de la cámara: ladeo, giro e inclinación. */
function place([x, y, z]: Vec, [ox, oy, oz, tilt, yaw, roll]: Pose, scale = 1): Vec {
  const cp = Math.cos(tilt), sp = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
  const rx = x * cr - y * sr, ry = x * sr + y * cr;
  const tz = -rx * sy + z * cy;
  return [ox + (rx * cy + z * sy) * scale, oy + (ry * cp - tz * sp) * scale, oz + (ry * sp + tz * cp) * scale];
}
/* El camino inverso. */
function unplace([vx, vy, vz]: Vec, [ox, oy, oz, tilt, yaw, roll]: Pose, scale = 1): Vec {
  const cp = Math.cos(tilt), sp = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
  const x = (vx - ox) / scale, y = (vy - oy) / scale, z = (vz - oz) / scale;
  const ry = y * cp + z * sp, tz = -y * sp + z * cp;
  const rx = x * cy - tz * sy;
  return [rx * cr + ry * sr, -rx * sr + ry * cr, x * sy + tz * cy];
}
const poseOf = ({ rotate: [tilt, yaw, roll = 0], at = [0, 0, 0] }: Shape): Pose => [...at, tilt, yaw, roll];

/* `others`: piezas sueltas que también pueden taparla. */
/* Dentro de un contorno. */
function inside(outline: Slab["outline"], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[i], [bx, by] = outline[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

function solid(shape: Shape, pitch: number, others: Shape[] = [], ghosts = false): Cloud {
  const pose = poseOf(shape);
  const scale = shape.scale ?? 1;
  const turn = (p: Vec) => place(p, pose, scale);
  const spin = (n: Vec) => place(n, [0, 0, 0, pose[3], pose[4], pose[5]]);
  const eye = unplace([0, 0, CAMERA], pose, scale);
  const covers = (solids: Box[], from: Vec, p: Vec) => solids.some(({ at, size }) => {
    let near = 0.004, far = Infinity;
    for (let a = 0; a < 3; a++) {
      const d = (from[a] - p[a]) / CAMERA || 1e-5;
      const t0 = (at[a] - size[a] / 2 - p[a]) / d, t1 = (at[a] + size[a] / 2 - p[a]) / d;
      near = Math.max(near, Math.min(t0, t1));
      far = Math.min(far, Math.max(t0, t1));
    }
    return far - near > 1e-4;
  });
  /* La silueta se prueba en varios puntos del tramo que cruza su grosor. */
  const veiled = (slabs: Slab[], from: Vec, p: Vec) => slabs.some(({ outline, z, depth }) => {
    const d = (from[2] - p[2]) / CAMERA || 1e-5;
    const t0 = (z - depth / 2 - p[2]) / d, t1 = (z + depth / 2 - p[2]) / d;
    const near = Math.max(0.004, Math.min(t0, t1)), far = Math.max(t0, t1);
    if (far - near < 1e-4) return false;
    const reach = Math.min(far, near + 0.4);
    for (let i = 0; i < 4; i++) {
      const s = near + ((reach - near) * i) / 3;
      if (inside(outline, p[0] + ((from[0] - p[0]) / CAMERA) * s, p[1] + ((from[1] - p[1]) / CAMERA) * s)) return true;
    }
    return false;
  });
  const opaque = ({ boxes }: Shape) => boxes.filter(({ kind }) => kind !== "wire");
  const own = opaque(shape);
  const around = others.map((other) => {
    const at = poseOf(other);
    return { at, eye: unplace([0, 0, CAMERA], at), solids: opaque(other), slabs: other.slabs ?? [] };
  });
  const covered = (p: Vec) => {
    if (covers(own, eye, p) || veiled(shape.slabs ?? [], eye, p)) return true;
    if (!around.length) return false;
    const view = turn(p);
    return around.some((other) => {
      const q = unplace(view, other.at);
      return covers(other.solids, other.eye, q) || veiled(other.slabs, other.eye, q);
    });
  };

  const cloud: Cloud = { lines: [], faces: [] };
  const row = ({ from, to, tone = 0.95, gap = 1 }: Line, thick = 0.92) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const steps = Math.max(1, Math.round(length / (pitch * 0.92 * gap)));
    for (let i = 0; i <= steps; i++) {
      const p = mix(from, to, i / steps);
      const hidden = covered(p);
      if (!hidden || ghosts) cloud.lines.push({ at: turn(p), tone, size: hidden ? 0 : pitch * thick });
    }
  };
  shape.lines?.forEach((line) => row(line, line.gap ? 0.66 : 0.86));

  const dot = (kind: keyof Cloud, p: Vec, tone: number, size: number) => {
    const hidden = covered(p);
    if (!hidden || ghosts) cloud[kind].push({ at: turn(p), tone, size: hidden ? 0 : size });
  };
  shape.slabs?.forEach(({ outline, z, depth, tone = 0 }) => {
    const shade = (n: Vec) => Math.min(1, Math.max(0, lightOn(spin(n)) + tone));
    const front = z + depth / 2, back = z - depth / 2;
    const lit = shade([0, 0, 1]);
    const xs = outline.map(([x]) => x), ys = outline.map(([, y]) => y);
    for (let x = Math.min(...xs) + pitch / 2; x < Math.max(...xs); x += pitch) for (let y = Math.min(...ys) + pitch / 2; y < Math.max(...ys); y += pitch) {
      if (inside(outline, x, y)) dot("faces", [x, y, front], lit, pitch * (0.3 + 0.62 * lit));
    }
    /* Contorno a paso constante, y el canto entre los dos. */
    const layers = Math.max(1, Math.round(depth / pitch));
    let left = 0;
    outline.forEach(([ax, ay], i) => {
      const [bx, by] = outline[(i + 1) % outline.length];
      const length = Math.hypot(bx - ax, by - ay);
      const rim = shade([(by - ay) / (length || 1), (ax - bx) / (length || 1), 0]);
      for (; left < length; left += pitch * 0.92) {
        const x = ax + ((bx - ax) * left) / length, y = ay + ((by - ay) * left) / length;
        dot("lines", [x, y, front], 0.95, pitch * 0.92);
        dot("lines", [x, y, back], 0.95, pitch * 0.92);
        for (let k = 1; k < layers; k++) dot("faces", [x, y, back + (depth * k) / layers], rim, pitch * (0.3 + 0.62 * rim));
      }
      left -= length;
    });
  });

  shape.boxes.forEach(({ at, size, tone = 0, kind }) => {
    if (kind === "plate") return;
    /* Con `ghosts` se teje siempre la cara delantera: el grano no cambia. */
    const facing = ghosts ? [1, 1, 1] : eye.map((e, a) => Math.sign(e - at[a]) || 1);
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3, c = (a + 2) % 3;
      /* Una pieza que gira enseña un canto en cada postura. */
      for (const side of kind ? [] : ghosts && a < 2 ? [1, -1] : [facing[a]]) {
        const normal = [0, 0, 0];
        normal[a] = side;
        const lit = Math.min(1, Math.max(0, lightOn(spin(normal as unknown as Vec)) + tone));
        const bead = pitch * (shape.ink ? 0.9 - 0.46 * lit : 0.3 + 0.62 * lit);
        const columns = Math.max(1, Math.round(size[b] / pitch) - 1), rows = Math.max(1, Math.round(size[c] / pitch) - 1);
        for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
          const p = [0, 0, 0];
          p[a] = at[a] + (side * size[a]) / 2;
          p[b] = at[b] + ((i + 1) / (columns + 1) - 0.5) * size[b];
          p[c] = at[c] + ((j + 1) / (rows + 1) - 0.5) * size[c];
          const hidden = covered(p as unknown as Vec);
          if (!hidden || ghosts) cloud.faces.push({ at: turn(p as unknown as Vec), tone: lit, size: hidden ? 0 : bead });
        }
      }
      /* Aristas paralelas a `a`. En alambre se dibujan todas; en una pieza
         sólida, las que ve la cámara. */
      for (const sb of [-1, 1]) for (const sc of [-1, 1]) {
        if (!kind && !ghosts && sb !== facing[b] && sc !== facing[c]) continue;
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

/* Las piezas del escritorio, en una de sus dos posturas. El mismo grano ocupa
   el mismo punto de la misma pieza en ambas, así que vuelan enteras. Los
   tapados en una postura esperan con tamaño 0; en las dos, no se tejen. */
function desk(pitch: number, gathered: boolean): Cloud {
  const pieces = DESK();
  const weave = (pose: 1 | 2) => {
    const shapes = pieces.map((piece): Shape => {
      const [x, y, z, tilt, yaw, roll] = piece[pose];
      return { ...piece[0], at: [x, y, z], rotate: [tilt, yaw, roll] };
    });
    return shapes.map((shape) => solid(shape, pitch, shapes.filter((other) => other !== shape), true));
  };
  const [now, then] = gathered ? [weave(2), weave(1)] : [weave(1), weave(2)];
  const pick = (kind: keyof Cloud) => now.flatMap((cloud, i) => cloud[kind].filter((bead, j) => bead.size > 0 || then[i][kind][j].size > 0));
  return { lines: pick("lines"), faces: pick("faces") };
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
export function buildShape(index: number, total: number, nodes: number, keep: Keep, light: boolean) {
  const layer = TEXTURE_WIDTH * layerHeight(total);
  const place = new Float32Array(layer * 4);
  const grains = new Float32Array(layer);
  const name = SHAPES[index];
  /* Las dos posturas del escritorio reparten el grano igual. */
  const random = createRandom(0x51 + (name === "loose" ? SHAPES.indexOf("discovery") : index) * 977);
  const shuffle = <T,>(items: T[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };
  const drawn = Array.from({ length: total }, (_, i) => i).filter(keep);
  const weave = (pitch: number) => name === "discovery" || name === "loose" ? desk(pitch, name === "discovery") : name === "wave" ? wave(light) : solid(CATALOG[name]!(), pitch);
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
