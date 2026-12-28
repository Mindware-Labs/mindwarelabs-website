import { FIBERS, fiberOf, lengthOf, ramp } from "./arm";
import { cableLength, type Side, strandOf } from "./cable";
import { type Ring, ringsOf, type Spot, stationsOf } from "./fiber";
import { letter } from "./letter";
import { Loom } from "./loom";

/* Empareja dos anillos de distinto número de granos. Los que sobran en uno
   salen de un vecino, sin tamaño, o van a parar a él. */
function pair(a: Ring, b: Ring, each: (a: Spot, b: Spot, inA: boolean, inB: boolean) => void) {
  const count = Math.max(a.length, b.length);
  let [seenA, seenB] = [-1, -1];
  for (let i = 0; i < count; i++) {
    const [atA, atB] = [Math.floor(i * a.length / count), Math.floor(i * b.length / count)];
    each(a[atA], b[atB], atA !== seenA, atB !== seenB);
    [seenA, seenB] = [atA, atB];
  }
}

/* Teje la escultura entera: cada grano sabe su sitio en el brazo y en la
   marca. `gap` es la separación entre granos, `reach`, el largo de los
   dos brazos y `cap`, el radio del extremo del botón. El del estudio es el reflejo del otro, grano a grano. */
export function weave(gap: number, reach: number, cap: number) {
  const loom = new Loom();
  for (let fiber = 0; fiber < FIBERS; fiber++) {
    const inArm = ringsOf(stationsOf(fiberOf(fiber, reach, cap), lengthOf(fiber, reach), gap), gap);
    for (const side of [-1, 1] as const) thread(loom, inArm, side, fiber, gap, side > 0 && cap ? reach : Infinity);
  }
  letter(loom, gap);
  return loom.fabric;
}

/* Una fibra, del brazo a la marca. Junto al botón, en `port`, los granos toman
   su color y se funden con él. */
function thread(loom: Loom, inArm: Ring[], side: Side, fiber: number, gap: number, port: number) {
  const inMark = ringsOf(stationsOf(strandOf(side, fiber), cableLength(side), gap), gap);
  const last = Math.max(inArm.length, inMark.length);
  for (let i = 0; i < last; i++) {
    const [a, b] = [Math.min(i, inArm.length - 1), Math.min(i, inMark.length - 1)];
    /* Lo que sobra del brazo acaba dentro del extremo de la marca. */
    pair(inArm[a], inMark[b], ([x, y, z, nx, ny, nz], to, inA, inB) => loom.add([side * x, y, z, side * nx, ny, nz], to, {
      side, way: x, part: "fiber", ink: ramp(port - 34, port - 3, x),
      size: inA && a === i ? 1 : 0,
      mark: inB && b === i ? 1 : 0,
      turn: b / inMark.length * (side < 0 ? 0.6 : 1),
    }));
  }
}
