import type { Grid } from "./grid";
import type { Height } from "./shapes";

/* Cada grano cuelga de su propio muelle. Un frente recorre la superficie y les
   va dando la altura nueva, así que un cambio a mitad de otro continúa desde
   donde esté cada uno. */
const STIFFNESS = 120;
const DAMPING = 13.5;
const SPEED = 4.2;
const KICK = 1.15;
const RING_SPEED = 2.6;
const RING_KICK = -2.1;
const SWELL = 9.6;

/* Suelo del que salen los granos la primera vez. */
const FLOOR = 0.1;

export class Membrane {
  readonly heights: Float32Array;
  /* Paso del frente, de 1 a 0. */
  readonly pulse: Float32Array;
  /* Lo que falta para que se vea el grano, de 1 a 0. */
  readonly veil: Float32Array;
  private readonly grid: Grid;
  private readonly speeds: Float32Array;
  private readonly goals: Float32Array;
  /* Segundos que faltan para que llegue el frente, o la onda de un toque. */
  private readonly front: Float32Array;
  private readonly ring: Float32Array;
  private shape: Height = () => FLOOR;
  /* Segundos de movimiento propio que le quedan a la figura. */
  private life = 0;
  private time = 0;

  constructor(grid: Grid) {
    const cells = (value: number) => new Float32Array(grid.count).fill(value);
    this.grid = grid;
    this.heights = cells(FLOOR);
    this.goals = cells(FLOOR);
    this.speeds = cells(0);
    this.pulse = cells(0);
    this.veil = cells(1);
    this.front = cells(-1);
    this.ring = cells(-1);
  }

  /* El frente sale de un punto y lleva la figura nueva. */
  send(shape: Height, [fromX, fromZ]: readonly [x: number, z: number], life = 0) {
    const { count, x, z, chance } = this.grid;
    this.shape = shape;
    this.life = life;
    for (let i = 0; i < count; i++) {
      this.front[i] = Math.hypot(x[i] - fromX, (z[i] - fromZ) * 0.9) / SPEED + chance[i] * 0.03;
    }
  }

  /* Otra figura, sin frente: los muelles la alcanzan solos. */
  aim(shape: Height) {
    const { count, x, z } = this.grid;
    this.shape = shape;
    for (let i = 0; i < count; i++) if (this.front[i] < 0) this.goals[i] = shape(x[i], z[i], this.time);
  }

  /* La figura ya formada. Con movimiento reducido y al cambiar de tamaño. */
  settle(shape: Height) {
    this.life = 0;
    this.ring.fill(-1);
    this.front.fill(-1);
    this.aim(shape);
    this.heights.set(this.goals);
    this.speeds.fill(0);
    this.pulse.fill(0);
    this.veil.fill(0);
  }

  /* El uso le devuelve el movimiento a una figura viva. */
  stir(life: number) {
    this.life = Math.max(this.life, life);
  }

  /* La superficie crece hacia el puntero y vuelve. Igual a cualquier ritmo de
     fotogramas. */
  brush(index: number, delta: number) {
    const { count, x, z } = this.grid;
    for (let i = 0; i < count; i++) {
      const away = Math.hypot(x[i] - x[index], (z[i] - z[index]) * 0.9) / 0.17;
      if (away < 2.5) this.speeds[i] += SWELL * delta * Math.exp(-away * away);
    }
  }

  /* Una onda desde el punto pulsado, que se apaga con la distancia. */
  touch(index: number) {
    const { count, x, z } = this.grid;
    for (let i = 0; i < count; i++) {
      const away = Math.hypot(x[i] - x[index], (z[i] - z[index]) * 0.9);
      this.ring[i] = away < 1.1 ? away / RING_SPEED : -1;
    }
  }

  /* Devuelve `true` mientras algo se mueva. */
  step(delta: number) {
    const { count, x, z } = this.grid;
    const { heights, speeds, goals, pulse, veil, front, ring } = this;
    const fade = Math.exp(-4.2 * delta);
    const reveal = Math.exp(-9 * delta);
    /* En el último segundo, el movimiento propio se frena hasta detenerse. */
    this.time += delta * Math.min(1, this.life);
    this.life = Math.max(0, this.life - delta);
    const alive = this.life > 0;
    let moving = alive;
    for (let i = 0; i < count; i++) {
      pulse[i] *= fade;
      if (front[i] >= 0) {
        moving = true;
        front[i] -= delta;
        if (front[i] < 0) {
          goals[i] = this.shape(x[i], z[i], this.time);
          speeds[i] += KICK;
          pulse[i] = 1;
        }
      } else {
        veil[i] *= reveal;
        if (alive) goals[i] = this.shape(x[i], z[i], this.time);
      }
      if (ring[i] >= 0) {
        moving = true;
        const wait = ring[i];
        ring[i] -= delta;
        if (ring[i] < 0) {
          speeds[i] += RING_KICK * Math.exp(-wait * 4.5);
          pulse[i] = Math.max(pulse[i], 0.8 * Math.exp(-wait * 4));
        }
      }
      speeds[i] += ((goals[i] - heights[i]) * STIFFNESS - speeds[i] * DAMPING) * delta;
      heights[i] += speeds[i] * delta;
      if (!moving && (Math.abs(speeds[i]) > 0.002 || pulse[i] > 0.01)) moving = true;
    }
    return moving;
  }
}
