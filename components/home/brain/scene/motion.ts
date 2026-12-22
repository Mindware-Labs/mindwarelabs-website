import type { BrainPointer } from "./pointer";

const TILT_RATE = 10;
const LENS_RATE = 16;
const LENS_FADE = 5;
/* Un parón no debe traducirse en un salto. */
const LONGEST_STEP = 0.05;

export type Spring = { value: number; speed: number };

/* Resorte críticamente amortiguado. Mantiene la velocidad al cambiar el destino. */
export function follow(axis: Spring, target: number, delta: number, rate: number) {
  const decay = Math.exp(-rate * delta);
  const offset = axis.value - target;
  const tangent = axis.speed + rate * offset;
  axis.value = target + (offset + tangent * delta) * decay;
  axis.speed = (axis.speed - rate * tangent * delta) * decay;
}

const spring = (): Spring => ({ value: 0, speed: 0 });
const place = (axis: Spring, value: number) => {
  axis.value = value;
  axis.speed = 0;
};

/* Reloj, inclinación y lente. Empieza en la pose del póster. */
export class StageMotion {
  /* Segundos de movimiento desde el póster. Se detiene con la escena. */
  time = 0;
  readonly tiltX = spring();
  readonly tiltY = spring();
  readonly lensX = spring();
  readonly lensY = spring();
  lens = 0;

  advance(pointer: BrainPointer, delta: number) {
    const step = Math.min(delta, LONGEST_STEP);
    this.time += step;
    follow(this.tiltX, pointer.x, step, TILT_RATE);
    follow(this.tiltY, pointer.y, step, TILT_RATE);
    /* La lente sigue al puntero mientras está encima. Al salir se apaga
       donde quedó, y al volver aparece ya en su sitio. */
    if (pointer.inside) {
      if (this.lens < 0.02) {
        place(this.lensX, pointer.x);
        place(this.lensY, -pointer.y);
      }
      follow(this.lensX, pointer.x, step, LENS_RATE);
      follow(this.lensY, -pointer.y, step, LENS_RATE);
    }
    this.lens += ((pointer.inside ? 1 : 0) - this.lens) * (1 - Math.exp(-LENS_FADE * step));
  }
}
