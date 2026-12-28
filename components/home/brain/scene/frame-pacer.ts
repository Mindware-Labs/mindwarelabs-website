const SLOW_FRAME = 1 / 45;
const WINDOW = 45;
const ROUNDS = 2;
/* Las pausas de pestaña y los parones sueltos no cuentan. */
const LONGEST_FRAME = 0.25;

/* Avisa cuando la media de fotogramas es lenta en dos tramos seguidos. */
export class FramePacer {
  private elapsed = 0;
  private frames = 0;
  private slowRounds = 0;

  /* Devuelve `true` en el fotograma en que conviene bajar la calidad. */
  measure(delta: number) {
    if (delta >= LONGEST_FRAME) return false;
    this.elapsed += delta;
    if (++this.frames < WINDOW) return false;
    this.slowRounds = this.elapsed / WINDOW > SLOW_FRAME ? this.slowRounds + 1 : 0;
    this.elapsed = 0;
    this.frames = 0;
    if (this.slowRounds < ROUNDS) return false;
    this.slowRounds = 0;
    return true;
  }
}
