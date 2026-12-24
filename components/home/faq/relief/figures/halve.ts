import { type Corner, LINE, Shell, type Solid, VERTEX } from "./shell";

type Row = readonly number[];

/* Las esquinas que quedan a un lado del eje vertical, más las dos del corte. */
function clip(corners: readonly Row[], side: -1 | 1): Row[] {
  return corners.flatMap((from, i) => {
    const to = corners[(i + 1) % corners.length];
    const [here, there] = [from[0] * side, to[0] * side];
    const kept = here >= 0 ? [from] : [];
    if (here * there >= 0) return kept;
    const part = here / (here - there);
    return [...kept, from.map((value, at) => value + (to[at] - value) * part)];
  });
}

/* La mitad de una pieza de ese grueso, con el corte limpio y macizo. */
export function halve({ faces, lines }: Solid, side: -1 | 1): Solid {
  const left: number[] = [];
  const cut = new Shell(faces[3]);
  const floor = faces.reduce((low, value, at) => at % VERTEX === 2 ? Math.min(low, value) : low, 0);
  for (let at = 0; at < faces.length; at += 3 * VERTEX) {
    const corners = clip([0, 1, 2].map((i) => [...faces.subarray(at + i * VERTEX, at + (i + 1) * VERTEX)]), side);
    for (let i = 2; i < corners.length; i++) left.push(...corners[0], ...corners[i - 1], ...corners[i]);
    /* El corte se rellena desde la cara hasta el fondo. */
    const [a, b] = corners.filter(([x]) => Math.abs(x) < 1e-6);
    const spot = ([, y, z]: Row, deep: boolean): Corner => ({ at: [0, y, deep ? floor : z], up: [-side, 0, 0], satin: true });
    if (a && b) cut.quad(spot(a, false), spot(b, false), spot(a, true), spot(b, true));
  }
  const edges: number[] = [];
  for (let at = 0; at < lines.length; at += LINE) {
    /* De ida y vuelta: el mismo recorte vale para un tramo. */
    const [a, b] = clip([[...lines.subarray(at, at + 4)], [...lines.subarray(at + 4, at + 7), lines[at + 3]]], side);
    if (a && b) edges.push(...a, ...b.slice(0, 3), 0);
  }
  return { faces: new Float32Array([...left, ...cut.solid.faces]), lines: new Float32Array(edges) };
}
