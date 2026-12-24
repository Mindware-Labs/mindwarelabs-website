/* Segundos que dura una mirada desde el último movimiento del puntero. */
const STARE = 0.22;

/* La figura mira al puntero, como el cerebro: se inclina apenas hacia él y los
   granos de debajo se abren. Después vuelve sola a su sitio. */
export class Lens {
  private x = 0;
  private y = 0;
  private goalX = 0;
  private goalY = 0;
  private force = 0;
  private left = 0;

  /* Lo que recibe el sombreador, que es quien abre los granos. */
  get at() {
    return [this.x, this.y, this.force] as const;
  }

  rest() {
    this.force = this.left = 0;
  }

  touch(x: number, y: number) {
    if (!this.force) [this.x, this.y] = [x, y];
    [this.goalX, this.goalY] = [x, y];
    this.left = STARE;
  }

  /* Devuelve `true` hasta que la figura vuelve al reposo. */
  step(delta: number) {
    const follow = 1 - Math.exp(-14 * delta);
    this.x += (this.goalX - this.x) * follow;
    this.y += (this.goalY - this.y) * follow;
    const goal = Number(this.left > 0);
    this.left = Math.max(0, this.left - delta);
    this.force += (goal - this.force) * (1 - Math.exp((goal ? -7 : -4.5) * delta));
    if (!goal && this.force < 0.004) this.force = 0;
    return this.force > 0;
  }

  /* Giro e inclinación hacia el puntero, en radianes. */
  lean(center: number, up: number, half: number) {
    const near = (value: number) => Math.max(-1, Math.min(1, value)) * this.force;
    return [0.13 * near((this.x - center) / half), -0.07 * near((this.y - up) / half)] as const;
  }
}
