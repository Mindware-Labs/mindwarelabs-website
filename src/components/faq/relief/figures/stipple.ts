import type { Cloud } from "./cloud";
import type { Solid } from "./shell";
import type { Body } from "./solids";

export type Pose = { yaw: number; pitch: number };

/* Dónde y cómo se coloca un cuerpo. `shown` descubre el recorrido de un trazo
   y `pulse` es el lugar de la señal que lo cruza, los dos de 0 a 1. */
type Placing = {
  x?: number; y?: number; z?: number;
  yaw?: number; roll?: number; size?: number;
  alpha?: number; ink?: number; shown?: number; pulse?: number;
};

/* Un cuerpo listo para la tarjeta gráfica, visto desde la cámara: giro por
   columnas, lugar y tamaño, y aspecto: opacidad, tinta, recorrido y señal. */
export type Stroke = {
  cloud: Cloud;
  solid: Solid;
  turn: readonly number[];
  place: readonly [x: number, y: number, z: number, size: number];
  look: readonly [alpha: number, ink: number, shown: number, pulse: number];
};

/* Distancia del ojo, en unidades de dibujo. */
export const EYE = 640;

/* Coloca los cuerpos ante la cámara. La tarjeta gráfica los proyecta, los
   ilumina y oculta lo que queda detrás. */
export class Stipple {
  strokes: Stroke[] = [];
  private turned = [0, 1, 0, 1];

  begin({ yaw, pitch }: Pose) {
    this.strokes = [];
    this.turned = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  }

  put(body: Body, { x = 0, y = 0, z = 0, yaw = 0, roll = 0, size = 1, alpha = 1, ink = 0, shown = 1, pulse = -1 }: Placing = {}) {
    if (alpha <= 0 || shown <= 0) return;
    const [sy, cy, sp, cp] = this.turned;
    const [sr, cr, sa, ca] = [Math.sin(roll), Math.cos(roll), Math.sin(yaw), Math.cos(yaw)];
    const seen = (a: number, b: number, c: number) => {
      const deep = c * cy - a * sy;
      return [a * cy + c * sy, b * cp - deep * sp, b * sp + deep * cp] as const;
    };
    /* El giro propio del cuerpo y, después, el de la cámara. */
    const spin = (a: number, b: number, c: number) => {
      const u = a * cr - b * sr;
      return seen(u * ca + c * sa, a * sr + b * cr, c * ca - u * sa);
    };
    this.strokes.push({
      cloud: body.cloud,
      solid: body.solid,
      turn: [...spin(1, 0, 0), ...spin(0, 1, 0), ...spin(0, 0, 1)],
      place: [...seen(x, y, z), size],
      look: [alpha, ink, shown, pulse],
    });
  }
}
