/* Segundos que tarda la señal en salir del signo, en cruzar el hilo y en bajar
   por la fibra, y lo que tarda la unión en soltarse. */
export const LEAD = 0.09;
export const CROSS = 0.27;
export const DESCEND = 0.34;
const RELEASE = 0.22;
/* Cuando la señal y el temblor del hilo han terminado. */
const DONE = 1.05;
/* Cuánto se inclina la fibra hacia la pregunta señalada. */
const LEAN = 0.18;

/* Lo que mandan las hojas de estilo: `--near`, `--out`, `--shots` y `--wait`,
   este en segundos. */
export type Orders = { near: boolean; out: boolean; shots: number; wait: number };

export const smooth = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

export const mix = (from: number, to: number, part: number) => from + (to - from) * part;

const toward = (value: number, goal: number, step: number) =>
  value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step);

/* Una pregunta que tira de la fibra. Todo parte de donde esté, así que se puede
   cambiar de idea a mitad de camino. */
export class Pull {
  /* Lo que cede la fibra. Con 1 toca el hilo y en negativo pasa al otro lado. */
  stretch = 0;
  /* De 0 a 1: el hilo que sale de la pregunta, el tramo encendido que baja al
     relieve y la luz de ese tramo. */
  reach = 0;
  drop = 0;
  glow = 0;
  /* Segundos desde que salió la última señal. En negativo, espera. */
  beat = DONE;
  private speed = 0;
  private shots = 0;

  get idle() {
    return !this.stretch && !this.reach && !this.glow;
  }

  /* Lo que ha avanzado la señal por el hilo y por la fibra, de 0 a 1. */
  get crossed() {
    return smooth(this.beat / CROSS);
  }

  get descended() {
    const t = Math.min(1, Math.max(0, (this.beat - CROSS) / DESCEND));
    return 1 - (1 - t) ** 2;
  }

  /* La señal se apaga al llegar. */
  get spark() {
    return this.beat < 0 ? 0 : 1 - smooth((this.beat - CROSS - DESCEND * 0.7) / (DESCEND * 0.6));
  }

  settle({ near, out, shots }: Orders) {
    this.shots = shots;
    this.stretch = out ? 1 : near ? LEAN : 0;
    this.reach = this.drop = this.glow = Number(out);
    this.speed = 0;
    this.beat = DONE;
  }

  /* Devuelve `true` mientras algo se mueva. */
  step(orders: Orders, delta: number) {
    if (orders.shots !== this.shots) {
      this.shots = orders.shots;
      this.beat = -orders.wait - LEAD;
    }
    this.beat = Math.min(DONE, this.beat + delta);
    /* Una pregunta ya abierta no se suelta mientras espera otra señal. */
    const open = orders.out && (this.beat >= 0 || this.reach > 0);
    const goal = open ? 1 : orders.near ? LEAN : 0;

    this.spring(goal, open, delta);
    this.reach = toward(this.reach, Number(open), delta / (open ? CROSS : RELEASE));
    this.glow = toward(this.glow, Number(open), delta / RELEASE);
    if (!open) this.drop = this.glow && this.drop;
    else if (this.reach === 1) this.drop = toward(this.drop, 1, delta / DESCEND);

    if (Math.abs(this.stretch - goal) < 0.002 && Math.abs(this.speed) < 0.02) {
      this.stretch = goal;
      this.speed = 0;
    }
    return this.beat < DONE || this.stretch !== goal || this.reach !== Number(open) || (open && this.drop < 1) || this.glow !== Number(open);
  }

  /* Al unirse llega sin pasarse. Al soltarse cruza la fibra apenas una vez. */
  private spring(goal: number, open: boolean, delta: number) {
    const pace = open ? 17 : 19;
    const damping = open ? 0.92 : 0.68;
    for (let half = 0; half < 2; half++) {
      this.speed += ((goal - this.stretch) * pace * pace - 2 * damping * pace * this.speed) * delta / 2;
      this.stretch += this.speed * delta / 2;
    }
  }
}
