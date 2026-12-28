/* Pide fotogramas mientras el paso devuelva `true`. Parado no consume nada. */
export class Clock {
  private readonly step: (delta: number) => boolean;
  private request = 0;
  private last = 0;

  constructor(step: (delta: number) => boolean) {
    this.step = step;
  }

  wake() {
    this.request ||= requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.request);
    this.request = this.last = 0;
  }

  /* Tras una pausa, el primer paso dura lo que un fotograma normal. */
  private readonly tick = (now: number) => {
    const delta = this.last ? Math.min((now - this.last) / 1000, 1 / 30) : 1 / 60;
    this.request = 0;
    const moving = this.step(delta);
    this.last = moving ? now : 0;
    if (moving) this.wake();
  };
}
