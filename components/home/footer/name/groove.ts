import { type Arc, PEN, pointAt, type Stroke, type Word } from "./letters";

/* Una palabra colocada en el lienzo: esquina y escala, en píxeles. */
export type Placed = { word: Word; x: number; y: number; scale: number };

/* Lejos de cualquier trazo, en medios trazos. El borde es 1. */
export const FAR = 4;
/* Píxeles que se miden más allá del borde, para suavizarlo. */
const SPARE = 2.5;

/* Lo que sigue se repite por píxel: sin listas intermedias y con `Math.sqrt`,
   que aquí tarda varias veces menos que `Math.hypot`. */
const span = (x: number, y: number) => Math.sqrt(x * x + y * y);

/* El punto del eje más próximo. Se reutiliza: hay uno por píxel. */
const foot = { x: 0, y: 0 };

/* El recuadro del eje: sus extremos y, en un arco, los puntos cardinales por los
   que pasa. */
function boundsOf(stroke: Stroke) {
  const points: (readonly [number, number])[] = [];
  if (stroke[0] === "arc") {
    const [, , , , from, to] = stroke;
    points.push(pointAt(stroke, from), pointAt(stroke, to));
    for (let turn = Math.ceil(from / 90) * 90; turn < to; turn += 90) points.push(pointAt(stroke, turn));
  } else points.push([stroke[1], stroke[2]], [stroke[3], stroke[4]]);
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
}

/* En cada fila, el hueco del centro de un arco queda lejos de su trazo: hasta
   dónde se puede saltar, a cada lado del centro. */
const hollowOf = (stroke: Stroke, reach: number, y: number) =>
  stroke[0] === "arc" ? Math.sqrt(Math.max(0, (stroke[3] - reach) ** 2 - (y - stroke[2]) ** 2)) * Number(stroke[3] > reach) : 0;

function toLine(x1: number, y1: number, x2: number, y2: number) {
  const [alongX, alongY] = [x2 - x1, y2 - y1];
  const length = alongX * alongX + alongY * alongY;
  return (x: number, y: number) => {
    const at = Math.max(0, Math.min(1, ((x - x1) * alongX + (y - y1) * alongY) / length));
    foot.x = x1 + alongX * at;
    foot.y = y1 + alongY * at;
  };
}

function toArc(arc: Arc, reach: number) {
  const [, centerX, centerY, radius, from, to] = arc;
  const [start, end] = [pointAt(arc, from), pointAt(arc, to)];
  const sweep = to - from;
  return (x: number, y: number) => {
    const outX = x - centerX;
    const outY = y - centerY;
    const away = span(outX, outY);
    foot.x = centerX + (outX * radius) / away;
    foot.y = centerY + (outY * radius) / away;
    if (sweep >= 360 || Math.abs(away - radius) > reach) return;
    const angle = (Math.atan2(outY, outX) * 180) / Math.PI - from;
    if (angle - Math.floor(angle / 360) * 360 <= sweep) return;
    const near = span(x - start[0], y - start[1]) < span(x - end[0], y - end[1]) ? start : end;
    foot.x = near[0];
    foot.y = near[1];
  };
}

/* El surco: tres números por píxel. Los dos primeros van del eje del trazo más
   próximo al píxel, y el tercero es esa distancia: 0 en el fondo y 1 en el borde.
   Con la dirección, el fondo y las uniones se conocen sin medir píxeles vecinos.
   Cada trazo solo recorre su propio recuadro. Las filas van de abajo arriba, como
   en WebGL. */
export function grooveOf(width: number, height: number, words: readonly Placed[]) {
  const groove = new Float32Array(width * height * 3).fill(FAR);
  for (const { word, x, y, scale } of words) {
    const reach = Math.min(PEN * FAR, PEN + SPARE / scale);
    for (const stroke of word.strokes) {
      const find = stroke[0] === "line" ? toLine(stroke[1], stroke[2], stroke[3], stroke[4]) : toArc(stroke, reach);
      const [left, top, right, bottom] = boundsOf(stroke);
      const lastRow = Math.min(height, Math.ceil(y + (bottom + reach) * scale));
      const lastColumn = Math.min(width, Math.ceil(x + (right + reach) * scale));
      for (let row = Math.max(0, Math.floor(y + (top - reach) * scale)); row < lastRow; row++) {
        const line = (height - 1 - row) * width;
        const atY = (row + 0.5 - y) / scale;
        const hollow = hollowOf(stroke, reach, atY);
        for (let column = Math.max(0, Math.floor(x + (left - reach) * scale)); column < lastColumn; column++) {
          const atX = (column + 0.5 - x) / scale;
          if (hollow && Math.abs(atX - stroke[1]) < hollow) {
            column = Math.max(column, Math.floor(x + (stroke[1] + hollow) * scale) - 1);
            continue;
          }
          find(atX, atY);
          const outX = (atX - foot.x) / PEN;
          const outY = (foot.y - atY) / PEN;
          const away = span(outX, outY);
          const cell = (line + column) * 3;
          if (away >= groove[cell + 2]) continue;
          groove[cell] = outX;
          groove[cell + 1] = outY;
          groove[cell + 2] = away;
        }
      }
    }
  }
  return groove;
}
