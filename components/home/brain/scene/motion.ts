import type { BrainPointer } from "./pointer";

const TILT_RATE = 10;
const LENS_RATE = 16;
const LENS_FADE = 5;
/* Un parón no debe traducirse en un salto. */
const LONGEST_STEP = 0.05;

/* Entrada de la pieza, en segundos. `lead` es lo que falta para la pose del
   póster cuando empieza: el impulso de apertura sale con el grano en camino. */
const FORMATION = { duration: 2.3, lead: 1.7 } as const;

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

/* Reloj, entrada, inclinación y lente. Empieza en la pose del póster, salvo
   que `gather` lo atrase para formar la pieza. */
export class StageMotion {
  /* Segundos de movimiento desde el póster. Se detiene con la escena. */
  time = 0;
  /* De 0, grano disperso, a 1, pieza formada. */
  formation = 1;
  readonly tiltX = spring();
  readonly tiltY = spring();
  readonly lensX = spring();
  readonly lensY = spring();
  lens = 0;

  /* Si aún se forma, o si el puntero ha dejado algo en movimiento. */
  get moving() {
    return this.formation < 1 || this.lens > 0.01 || Math.hypot(this.tiltX.speed, this.tiltY.speed) > 0.01;
  }

  gather() {
    this.time = -FORMATION.lead;
    this.formation = 0;
  }

  advance(pointer: BrainPointer, delta: number) {
    const step = Math.min(delta, LONGEST_STEP);
    this.time += step;
    this.formation = Math.min(1, this.formation + step / FORMATION.duration);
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
