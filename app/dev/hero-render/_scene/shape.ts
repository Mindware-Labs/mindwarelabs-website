/* Prototipo del hero (dirección C, «A la medida»). Superficie aislada: nada de
   producción importa de aquí.

   La «operación» es un polígono ortogonal con las esquinas redondeadas: un
   cuerpo, un lóbulo abajo a la izquierda, una pestaña a la derecha y una
   muesca arriba. Ninguna plantilla rectangular lo cubre. De su campo de
   distancia con signo (negativo dentro) salen la mancha de tinta, el trazo de
   medida y la pieza a medida, así que coinciden por construcción.
   Unidades: metros de la escena; x a la derecha, y hacia el fondo (en el
   mundo, la y 2D es -z). */

export type Vec2 = [number, number];

/* Vértices en sentido antihorario y el radio de cada esquina (convexas
   grandes y amables, cóncavas como un filete). */
const CORNERS: [number, number, number][] = [
  [-1.52, -1.07, 0.16],
  [-0.56, -1.07, 0.16],
  [-0.56, -0.48, 0.12],
  [0.88, -0.48, 0.16],
  [0.88, 0.08, 0.1],
  [1.52, 0.08, 0.14],
  [1.52, 0.76, 0.14],
  [0.88, 0.76, 0.1],
  [0.88, 1.08, 0.16],
  [0.4, 1.08, 0.08],
  [0.4, 0.86, 0.09],
  [-0.28, 0.86, 0.09],
  [-0.28, 1.08, 0.08],
  [-1.52, 1.08, 0.16],
];

function roundedOutline(arcSteps = 10): Vec2[] {
  const n = CORNERS.length;
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const [px, py, r] = CORNERS[i];
    const [ax, ay] = CORNERS[(i - 1 + n) % n];
    const [bx, by] = CORNERS[(i + 1) % n];
    let inx = px - ax;
    let iny = py - ay;
    let l = Math.hypot(inx, iny);
    inx /= l;
    iny /= l;
    let ox = bx - px;
    let oy = by - py;
    l = Math.hypot(ox, oy);
    ox /= l;
    oy /= l;
    const sx = px - inx * r;
    const sy = py - iny * r;
    const cx = sx + ox * r;
    const cy = sy + oy * r;
    const a0 = Math.atan2(sy - cy, sx - cx);
    let a1 = Math.atan2(py + oy * r - cy, px + ox * r - cx);
    let d = a1 - a0;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    a1 = a0 + d;
    for (let k = 0; k <= arcSteps; k++) {
      const a = a0 + (d * k) / arcSteps;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return out;
}

export const OUTLINE = roundedOutline();

/* Distancia exacta al contorno, con signo por la regla par-impar. */
export function sdTarget(x: number, y: number) {
  let d2 = Infinity;
  let inside = false;
  const n = OUTLINE.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [ax, ay] = OUTLINE[j];
    const [bx, by] = OUTLINE[i];
    const ex = bx - ax;
    const ey = by - ay;
    const wx = x - ax;
    const wy = y - ay;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const dx = wx - ex * t;
    const dy = wy - ey * t;
    const dd = dx * dx + dy * dy;
    if (dd < d2) d2 = dd;
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  const d = Math.sqrt(d2);
  return inside ? -d : d;
}

export const TARGET_BOUNDS = { minX: -1.55, maxX: 1.55, minY: -1.1, maxY: 1.11 };

/* Rejilla donde se evalúa el campo. Se calcula una vez: la tinta, el trazo y
   la pieza solo le suman un desplazamiento o lo intersecan. */
export type Field = { x0: number; y0: number; nx: number; ny: number; step: number; v: Float32Array };

export function sampleField(f: (x: number, y: number) => number, x0: number, y0: number, x1: number, y1: number, step: number): Field {
  const nx = Math.ceil((x1 - x0) / step) + 1;
  const ny = Math.ceil((y1 - y0) / step) + 1;
  const v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) v[j * nx + i] = f(x0 + i * step, y0 + j * step);
  }
  return { x0, y0, nx, ny, step, v };
}

export function mapField(field: Field, fn: (value: number, x: number, y: number) => number): Field {
  const { x0, y0, nx, ny, step } = field;
  const v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) v[j * nx + i] = fn(field.v[j * nx + i], x0 + i * step, y0 + j * step);
  }
  return { ...field, v };
}

/* Marching squares. Devuelve los bucles cerrados de la curva valor = 0,
   ordenados de mayor a menor área y en sentido antihorario. */
export function contour({ x0, y0, nx, ny, step, v }: Field): Vec2[][] {
  const V = nx * ny;
  const point = new Map<number, Vec2>();
  const edgePoint = (key: number) => {
    let p = point.get(key);
    if (p) return p;
    if (key < V) {
      const j = Math.floor(key / nx);
      const i = key - j * nx;
      const a = v[j * nx + i];
      const b = v[j * nx + i + 1];
      p = [x0 + (i + a / (a - b)) * step, y0 + j * step];
    } else {
      const k = key - V;
      const j = Math.floor(k / nx);
      const i = k - j * nx;
      const a = v[j * nx + i];
      const b = v[(j + 1) * nx + i];
      p = [x0 + i * step, y0 + (j + a / (a - b)) * step];
    }
    point.set(key, p);
    return p;
  };

  const links = new Map<number, number[]>();
  const link = (e1: number, e2: number) => {
    const l1 = links.get(e1);
    if (l1) l1.push(e2);
    else links.set(e1, [e2]);
    const l2 = links.get(e2);
    if (l2) l2.push(e1);
    else links.set(e2, [e1]);
  };

  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = v[j * nx + i];
      const b = v[j * nx + i + 1];
      const c = v[(j + 1) * nx + i + 1];
      const d = v[(j + 1) * nx + i];
      const idx = (a < 0 ? 1 : 0) | (b < 0 ? 2 : 0) | (c < 0 ? 4 : 0) | (d < 0 ? 8 : 0);
      if (idx === 0 || idx === 15) continue;
      const e0 = j * nx + i;
      const e2 = (j + 1) * nx + i;
      const e3 = V + j * nx + i;
      const e1 = V + j * nx + i + 1;
      const center = (a + b + c + d) / 4 < 0;
      switch (idx) {
        case 1: case 14: link(e3, e0); break;
        case 2: case 13: link(e0, e1); break;
        case 3: case 12: link(e3, e1); break;
        case 4: case 11: link(e1, e2); break;
        case 6: case 9: link(e0, e2); break;
        case 7: case 8: link(e3, e2); break;
        case 5:
          if (center) { link(e0, e1); link(e2, e3); } else { link(e3, e0); link(e1, e2); }
          break;
        case 10:
          if (center) { link(e3, e0); link(e1, e2); } else { link(e0, e1); link(e2, e3); }
          break;
      }
    }
  }

  const loops: Vec2[][] = [];
  const visited = new Set<number>();
  for (const start of links.keys()) {
    if (visited.has(start)) continue;
    const loop: Vec2[] = [];
    let prev = -1;
    let cur = start;
    while (!visited.has(cur)) {
      visited.add(cur);
      loop.push(edgePoint(cur));
      const next = (links.get(cur) ?? []).find((m) => m !== prev && !visited.has(m));
      if (next === undefined) break;
      prev = cur;
      cur = next;
    }
    if (loop.length >= 3) loops.push(loop);
  }

  return loops
    .map((loop) => (signedArea(loop) < 0 ? loop.reverse() : loop))
    .sort((p, q) => Math.abs(signedArea(q)) - Math.abs(signedArea(p)));
}

export function signedArea(loop: Vec2[]) {
  let s = 0;
  for (let i = 0; i < loop.length; i++) {
    const [ax, ay] = loop[i];
    const [bx, by] = loop[(i + 1) % loop.length];
    s += ax * by - bx * ay;
  }
  return s / 2;
}

/* Quita puntos demasiado juntos (marching squares deja pares casi
   duplicados que estropean el biselado). */
export function decimate(loop: Vec2[], minDist: number): Vec2[] {
  const out: Vec2[] = [loop[0]];
  for (let i = 1; i < loop.length; i++) {
    const [px, py] = out[out.length - 1];
    if (Math.hypot(loop[i][0] - px, loop[i][1] - py) >= minDist) out.push(loop[i]);
  }
  const [fx, fy] = out[0];
  const [lx, ly] = out[out.length - 1];
  if (Math.hypot(fx - lx, fy - ly) < minDist) out.pop();
  return out;
}

/* Rota un bucle para que empiece en el punto más cercano a `near`: así el
   trazo de medida arranca siempre en el mismo sitio. */
export function startNear(loop: Vec2[], near: Vec2): Vec2[] {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < loop.length; i++) {
    const d = Math.hypot(loop[i][0] - near[0], loop[i][1] - near[1]);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return [...loop.slice(best), ...loop.slice(0, best)];
}

export function polylineLength(points: Vec2[]) {
  let len = 0;
  for (let i = 0; i < points.length - 1; i++) {
    len += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
  }
  return len;
}
