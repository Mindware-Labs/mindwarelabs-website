/* La interfaz que se enciende sobre la pieza a medida. Se dibuja en un canvas
   2D que hace de textura de su cara superior. Sin texto: módulos, trazos y
   nodos redondos (el motivo del circuito del logo). Colores = tokens de
   DESIGN.md, escritos como hex porque aquí no hay CSS que los resuelva. */

import { TARGET_BOUNDS, type Vec2 } from "./shape";

const C = {
  base: "#fafafc", // ink-25
  card: "#ffffff",
  line: "#c4c0ca", // ink-300
  lineStrong: "#958f9c", // ink-400
  ink: "#1e1b22", // ink-900
  soft: "#dddae1", // ink-200
  plum: "#7a3a8e", // plum-500
  plumSoft: "#f8edfb", // plum-50
  plumBorder: "#d9b8e6", // plum-200
  plumHalo: "#eadff0", // plum-100
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
/* Progreso local de un tramo [a, b] dentro del reloj u. */
const seg = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));

type Path = Vec2[];

/* Trazos del diagrama: ortogonales, terminan en nodos. */
const NODES: Record<string, Vec2> = {
  n1: [-0.72, 0.52],
  n2: [-0.2, 0.52],
  n3: [-0.2, 0.06],
  n4: [0.3, 0.06],
  n5: [0.3, 0.55],
  n6: [0.62, -0.24],
};
const MAIN_PATH: Path = [NODES.n1, NODES.n2, NODES.n3, NODES.n4];
const BRANCHES: { path: Path; start: number; end: string | null }[] = [
  { path: [NODES.n4, NODES.n5], start: 0.5, end: "n5" },
  { path: [NODES.n4, [0.3, -0.24], NODES.n6], start: 0.56, end: "n6" },
  { path: [NODES.n5, [0.8, 0.55]], start: 0.68, end: null },
];

export function createUiTexture(outline: Vec2[], pxPerUnit = 680) {
  const { minX, maxX, minY, maxY } = TARGET_BOUNDS;
  const w = Math.round((maxX - minX) * pxPerUnit);
  const h = Math.round((maxY - minY) * pxPerUnit);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const X = (x: number) => (x - minX) * pxPerUnit;
  const Y = (y: number) => (maxY - y) * pxPerUnit;
  const S = (d: number) => d * pxPerUnit;

  const clip = new Path2D();
  outline.forEach(([x, y], i) => (i ? clip.lineTo(X(x), Y(y)) : clip.moveTo(X(x), Y(y))));
  clip.closePath();

  const roundRect = (x0: number, y0: number, x1: number, y1: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(X(x0), Y(y1), S(x1 - x0), S(y1 - y0), S(r));
  };

  /* Dibuja una polilínea ortogonal hasta la fracción p de su longitud, con
     las esquinas redondeadas. */
  const drawPath = (path: Path, p: number, color: string, width: number) => {
    if (p <= 0) return;
    const lens = path.slice(1).map((pt, i) => Math.hypot(pt[0] - path[i][0], pt[1] - path[i][1]));
    const total = lens.reduce((s, l) => s + l, 0);
    let remaining = total * clamp01(p);
    ctx.beginPath();
    ctx.moveTo(X(path[0][0]), Y(path[0][1]));
    for (let i = 1; i < path.length && remaining > 0; i++) {
      const [ax, ay] = path[i - 1];
      const [bx, by] = path[i];
      const l = lens[i - 1];
      const t = Math.min(1, remaining / l);
      const ex = ax + (bx - ax) * t;
      const ey = ay + (by - ay) * t;
      if (t === 1 && i < path.length - 1) {
        ctx.arcTo(X(bx), Y(by), X(path[i + 1][0]), Y(path[i + 1][1]), S(0.06));
      } else {
        ctx.lineTo(X(ex), Y(ey));
      }
      remaining -= l;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = S(width);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const node = (p: Vec2, appear: number, selected: number) => {
    if (appear <= 0) return;
    const k = 0.6 + 0.4 * easeOut(appear);
    ctx.globalAlpha = clamp01(appear * 1.6);
    if (selected > 0) {
      ctx.beginPath();
      ctx.arc(X(p[0]), Y(p[1]), S(0.115 * (0.7 + 0.3 * easeOut(selected))), 0, Math.PI * 2);
      ctx.fillStyle = C.plumHalo;
      ctx.globalAlpha = clamp01(selected) * clamp01(appear * 1.6);
      ctx.fill();
      ctx.globalAlpha = clamp01(appear * 1.6);
    }
    ctx.beginPath();
    ctx.arc(X(p[0]), Y(p[1]), S(0.052 * k), 0, Math.PI * 2);
    ctx.fillStyle = selected > 0.5 ? C.plum : C.card;
    ctx.fill();
    ctx.lineWidth = S(0.014);
    ctx.strokeStyle = selected > 0.5 ? C.plum : C.ink;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  /* u: segundos desde que la pieza encaja. 0 = superficie en blanco;
     ~1.1 = interfaz completa. */
  const draw = (u: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.clip(clip);
    ctx.fillStyle = C.base;
    ctx.fillRect(0, 0, w, h);

    if (u > 0) {
      /* Columna lateral: marca y navegación, una opción seleccionada. */
      const side = [0.86, 0.6, 0.38, 0.16, -0.06];
      side.forEach((y, i) => {
        const a = easeOut(seg(u, 0.02 + i * 0.035 - i * i * 0.002, 0.3 + i * 0.03));
        if (a <= 0) return;
        ctx.globalAlpha = a;
        if (i === 0) {
          ctx.beginPath();
          ctx.arc(X(-1.27), Y(y), S(0.055), 0, Math.PI * 2);
          ctx.fillStyle = C.ink;
          ctx.fill();
        } else if (i === 2) {
          roundRect(-1.35, y - 0.075, -1.19, y + 0.075, 0.04);
          ctx.fillStyle = C.plumSoft;
          ctx.fill();
          ctx.lineWidth = S(0.008);
          ctx.strokeStyle = C.plumBorder;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(X(-1.27), Y(y), S(0.022), 0, Math.PI * 2);
          ctx.fillStyle = C.plum;
          ctx.fill();
        } else {
          roundRect(-1.35, y - 0.075, -1.19, y + 0.075, 0.04);
          ctx.fillStyle = C.soft;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
      const divider = easeOut(seg(u, 0.05, 0.4));
      if (divider > 0) {
        ctx.beginPath();
        ctx.moveTo(X(-1.1), Y(1.0));
        ctx.lineTo(X(-1.1), Y(1.0 - 1.2 * divider));
        ctx.strokeStyle = C.line;
        ctx.lineWidth = S(0.008);
        ctx.stroke();
      }

      /* Tarjetas: gráfico de barras en el lóbulo, indicador en la pestaña. */
      const cardIn = (a: number) => {
        ctx.globalAlpha = easeOut(a);
        return easeOut(a) > 0;
      };
      if (cardIn(seg(u, 0.22, 0.55))) {
        roundRect(-1.38, -0.97, -0.72, -0.34, 0.06);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.lineWidth = S(0.008);
        ctx.strokeStyle = C.line;
        ctx.stroke();
        const bars = [0.22, 0.36, 0.27, 0.44, 0.31];
        bars.forEach((bh, i) => {
          const g = easeOut(seg(u, 0.36 + i * 0.04, 0.72 + i * 0.03));
          const x = -1.29 + i * 0.112;
          roundRect(x, -0.88, x + 0.07, -0.88 + bh * g, 0.018);
          ctx.fillStyle = i === 3 ? C.ink : C.line;
          ctx.fill();
        });
      }
      ctx.globalAlpha = 1;
      if (cardIn(seg(u, 0.3, 0.62))) {
        roundRect(0.8, 0.17, 1.4, 0.68, 0.06);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.lineWidth = S(0.008);
        ctx.strokeStyle = C.line;
        ctx.stroke();
        const cx = X(1.1);
        const cy = Y(0.425);
        ctx.lineCap = "round";
        ctx.lineWidth = S(0.034);
        ctx.beginPath();
        ctx.arc(cx, cy, S(0.15), 0, Math.PI * 2);
        ctx.strokeStyle = C.soft;
        ctx.stroke();
        const sweep = easeInOut(seg(u, 0.45, 1.0)) * 0.72;
        if (sweep > 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, S(0.15), -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2);
          ctx.strokeStyle = C.ink;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      /* Diagrama: el trazo principal se dibuja y enciende sus nodos al
         pasar; las ramas salen del nodo seleccionado. */
      const mainP = easeInOut(seg(u, 0.08, 0.62));
      drawPath(MAIN_PATH, mainP, C.ink, 0.014);
      BRANCHES.forEach((b) => drawPath(b.path, easeInOut(seg(u, b.start, b.start + 0.3)), C.lineStrong, 0.011));

      const mainLens = [0, 0.52, 0.46, 0.5];
      const mainTotal = mainLens.reduce((s, l) => s + l, 0);
      let acc = 0;
      ["n1", "n2", "n3", "n4"].forEach((key, i) => {
        acc += mainLens[i];
        const reachAt = 0.08 + (acc / mainTotal) * 0.54;
        const sel = key === "n4" ? easeOut(seg(u, 0.66, 0.92)) : 0;
        node(NODES[key], seg(u, reachAt - 0.02, reachAt + 0.16), sel);
      });
      BRANCHES.forEach((b) => {
        if (b.end) node(NODES[b.end], seg(u, b.start + 0.24, b.start + 0.42), 0);
      });
    }

    ctx.restore();
  };

  draw(0);
  return { canvas, draw };
}
