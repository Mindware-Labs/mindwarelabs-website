/* Segundos que tarda la luz en cruzar el nombre y en retirarse. */
const RISE = 1.5;
const FALL = 0.3;

/* La lámpara. Al llegar recorre el nombre desde la izquierda. Con el puntero
   cerca se acerca a él y después vuelve a su sitio. Cada valor sigue desde
   donde esté, así que se puede cambiar de idea a mitad de camino. */
export class Lamp {
  front = 0;
  near = 0;
  x = 0;
  y = 0;
  private lit = false;
  private held = false;
  private brief = false;
  private goalX = 0;
  private goalY = 0;

  light() { this.lit = true; }

  snuff() { this.lit = this.held = false; }

  /* Nadie la ve: la próxima visita empieza de nuevo. */
  reset() { this.front = this.near = 0; }

  /* Sin movimiento: el nombre ya tallado. */
  settle() {
    this.lit = true;
    this.front = 1;
    this.near = 0;
  }

  follow(x: number, y: number) {
    if (this.near < 0.02) [this.x, this.y] = [x, y];
    [this.goalX, this.goalY] = [x, y];
    this.held = true;
    this.brief = false;
  }

  /* Un toque dura menos que el viaje: la lámpara llega y después vuelve. */
  leave(brief: boolean) {
    if (brief) this.brief = this.held;
    else this.held = false;
  }

  /* Devuelve `true` hasta que todo está en su sitio. Dos fotogramas pueden
     traer la misma hora: no moverse no es haber llegado. */
  step(delta: number) {
    if (this.brief && this.near > 0.9) this.held = this.brief = false;
    const goal = Number(this.held && this.lit);
    const chase = 1 - Math.exp(-9 * delta);
    this.front = Math.max(0, Math.min(1, this.front + delta / (this.lit ? RISE : -FALL)));
    this.near += (goal - this.near) * (1 - Math.exp((goal ? -4.5 : -3) * delta));
    this.x += (this.goalX - this.x) * chase;
    this.y += (this.goalY - this.y) * chase;
    if (Math.abs(goal - this.near) < 0.002) this.near = goal;
    if (Math.hypot(this.goalX - this.x, this.goalY - this.y) < 0.1) [this.x, this.y] = [this.goalX, this.goalY];
    return this.front !== Number(this.lit) || this.near !== goal || (goal > 0 && (this.x !== this.goalX || this.y !== this.goalY));
  }
}
