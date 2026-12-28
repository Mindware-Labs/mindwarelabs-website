import { Modeler } from "../../faq/relief/figures/modeler";
import { plank } from "../../faq/relief/figures/plank";
import { type Solid, VERTEX } from "../../faq/relief/figures/shell";
import type { Stroke } from "../../faq/relief/figures/stipple";
import { ramp } from "../../faq/relief/shapes";
import { foldsOf, HALF_WIDTH } from "./fabric/letter";
import type { Frame } from "./sculptor";
import { paperSignal } from "./shaders/thread";

type Fold = { z: number; solid: Solid };

/* Dos transformaciones en coordenadas del sobre. La solapa se levanta
   alrededor del borde superior sin estirar el papel. Cada columna tiene
   tres componentes, la cuarta es la traslación. */
export function posesOf({ tie, body }: Pick<Frame, "tie" | "body">, flapZ: number) {
  const roll = 0.14 * (1 - body[1]);
  const yaw = -0.32 * (1 - body[1]);
  const [sr, cr, sy, cy] = [Math.sin(roll), Math.cos(roll), Math.sin(yaw), Math.cos(yaw)];
  const rotate = (x: number, y: number, z: number) => {
    const u = cr * x - sr * y;
    return [cy * u + sy * z, sr * x + cr * y, cy * z - sy * u];
  };
  return [0, -0.105 * (1 - tie[1])].flatMap((angle) => {
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    const offset = rotate(0, 55 * (1 - c) + flapZ * s, flapZ * (1 - c) - 55 * s);
    offset[1] += 6 * tie[0];
    return [...rotate(1, 0, 0), ...rotate(0, c, s), ...rotate(0, -s, c), ...offset];
  });
}

/* El mismo giro del puntero que reciben los granos en thread.ts. */
function strokeOf({ z, solid }: Fold, pose: number[], turn: readonly number[]): Omit<Stroke, "cloud"> {
  const apply = (x: number, y: number, z: number) =>
    [0, 1, 2].map((i) => turn[i] * x + turn[i + 3] * y + turn[i + 6] * z);
  const [x, y, up] = apply(pose[9] + z * pose[6], pose[10] + z * pose[7], pose[11] + z * pose[8]);
  const axes = [0, 3, 6].flatMap((i) => apply(pose[i], pose[i + 1], pose[i + 2]));
  /* El corte del trazo queda fuera del papel. Justo en el canto, el
     redondeo del interpolador descartaría muestras de la cara lateral. */
  return { solid, turn: axes, place: [x, y, up, 1], look: [1, 0, HALF_WIDTH + 1, -1] };
}

export class Paper {
  readonly modeler: Modeler;
  private folds: Fold[] = [];
  private gap = 0;

  constructor(gl: WebGL2RenderingContext) {
    this.modeler = new Modeler(gl, paperSignal);
  }

  place(frame: Frame) {
    const gap = frame.camera[3];
    if (gap !== this.gap) {
      this.modeler.clear();
      this.gap = gap;
      this.folds = foldsOf(gap).map(({ ring, z, depth, bevel, ink, etched }) => {
        const solid = plank([ring], depth, bevel, { ink, etched });
        /* El recorrido de la señal va de izquierda a derecha en el papel. */
        for (let i = 0; i < solid.faces.length; i += VERTEX) solid.faces[i + 7] = solid.faces[i];
        return { z, solid };
      });
    }
    const [, , mark, entry] = frame.tie;
    const phase = ramp(0.65, 1, entry) * (1 - ramp(0, 0.12, mark));
    const poses = posesOf(frame, this.folds[2].z);
    /* Corte a mitad del espacio libre entre el bolsillo y la solapa. */
    const hinge = this.folds[1].z + 1;
    const strokes = phase ? this.folds.map((fold) =>
      strokeOf(fold, fold.z > hinge ? poses.slice(12) : poses, frame.turn)) : [];
    return { frame, phase, poses, hinge, pen: { strokes } };
  }
}
