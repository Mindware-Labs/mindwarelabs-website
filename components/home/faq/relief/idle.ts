/* Lo que se trabaja de una vez, aunque el rato libre sea más largo: una
   pulsación no debe esperar. */
const MOST = 8;

/* Hace un trabajo por partes en los ratos libres del navegador. Cada parte
   recibe los milisegundos libres y devuelve `true` si queda más. */
export class Idle {
  private readonly part: (spare: number) => boolean;
  private stop?: () => void;

  constructor(part: (spare: number) => boolean) {
    this.part = part;
  }

  start() {
    if (this.stop) return;
    const run = (deadline?: IdleDeadline) => {
      this.stop = undefined;
      if (this.part(Math.min(MOST, deadline?.timeRemaining() ?? MOST))) this.start();
    };
    /* Safari no avisa de los ratos libres. */
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(run);
      this.stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(() => run(), 80);
      this.stop = () => clearTimeout(id);
    }
  }

  pause() {
    this.stop?.();
    this.stop = undefined;
  }
}
