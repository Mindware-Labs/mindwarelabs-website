/* Hace un trabajo por partes en los ratos libres del navegador. Cada parte
   devuelve `true` si queda más. */
export class Idle {
  private readonly part: () => boolean;
  private stop?: () => void;

  constructor(part: () => boolean) {
    this.part = part;
  }

  start() {
    if (this.stop) return;
    const run = () => {
      this.stop = undefined;
      if (this.part()) this.start();
    };
    /* Safari no avisa de los ratos libres. */
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(run);
      this.stop = () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(run, 80);
      this.stop = () => clearTimeout(id);
    }
  }

  pause() {
    this.stop?.();
    this.stop = undefined;
  }
}
