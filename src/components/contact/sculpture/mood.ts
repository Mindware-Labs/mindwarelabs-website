import type { Signal } from "../channel";

/* Cómo está la escultura, de 0 a 1. */
type Values = {
  /* Lo que se acercan los brazos y lo que baja la solapa. */
  near: number;
  links: number;
  /* Cuerpo del brazo de la persona. */
  body: number;
  /* Tensión junto al hueco y avance del hilo hacia el botón. */
  tense: number;
  lit: number;
};

const CONNECTED: Values = { near: 1, links: 1, body: 1, tense: 1, lit: 1 };

/* Cada dato cuenta por separado, en cualquier orden. Quién escribe
   y su empresa no cambian el resultado: la empresa solo provoca un impulso. */
function goalOf({ stage, ready, complete }: Signal): Values {
  if (stage === "sending" || stage === "done") return CONNECTED;
  const [name, email, message] = (["name", "email", "message"] as const).map((field) => Number(ready.includes(field)));
  return {
    near: complete ? 0.6 : 0.34 * email,
    links: complete ? 0.8 : 0.42 * message,
    body: name,
    tense: complete ? 0.14 : 0,
    lit: Number(complete),
  };
}

/* Rapidez de los muelles, por segundo. Al enviar todo responde deprisa. Si
   falla, los brazos vuelven con calma. */
const PACE: Record<Signal["stage"], number> = { open: 6.5, sending: 12, failed: 4.5, done: 12 };
/* Segundos de la entrada, del paso a la marca y del regreso. */
const ENTRY = 1.15;
const TURN = 1.05;
const BACK = 0.8;

const names = Object.keys(CONNECTED) as (keyof Values)[];

/* Lleva la escultura de un estado a otro, siempre desde donde esté. */
export class Mood {
  readonly now: Values;
  /* La entrada y el paso a la marca, de 0 a 1. */
  entry = 0;
  mark = 0;
  private readonly speed: Values = { near: 0, links: 0, body: 0, tense: 0, lit: 0 };
  private goal: Values;
  private stage: Signal["stage"];

  constructor(signal: Signal) {
    this.goal = goalOf(signal);
    this.stage = signal.stage;
    this.now = { ...this.goal };
  }

  follow(signal: Signal) {
    this.goal = goalOf(signal);
    this.stage = signal.stage;
  }

  /* Al estado final, sin recorrido. */
  settle() {
    Object.assign(this.now, this.goal);
    for (const name of names) this.speed[name] = 0;
    this.entry = 1;
    this.mark = Number(this.stage === "done");
  }

  /* Muelles sin rebote. Devuelve `true` mientras algo se mueva. */
  step(delta: number) {
    const pace = PACE[this.stage];
    let moving = false;
    for (const name of names) {
      const away = this.now[name] - this.goal[name];
      if (Math.abs(away) < 0.0006 && Math.abs(this.speed[name]) < 0.004) {
        this.now[name] = this.goal[name];
        this.speed[name] = 0;
        continue;
      }
      const push = (this.speed[name] + pace * away) * delta;
      const fall = Math.exp(-pace * delta);
      this.now[name] = this.goal[name] + (away + push) * fall;
      this.speed[name] = (this.speed[name] - pace * push) * fall;
      moving = true;
    }
    this.entry = Math.min(1, this.entry + delta / ENTRY);
    /* La marca espera a que se cierre el sobre. */
    if (this.stage !== "done") this.mark = Math.max(0, this.mark - delta / BACK);
    else if (this.now.near > 0.9) this.mark = Math.min(1, this.mark + delta / TURN);
    return moving || this.entry < 1 || (this.mark > 0 && this.mark < 1) || (this.stage === "done" && this.mark < 1);
  }
}
