/* Parte del hueco que debe verse para que entre la figura. Lo de arriba es
   cielo: con la mitad ya asoman las cumbres. */
const SEEN = 0.5;

/* Cuánto se ve del lienzo: algo, para dibujar, o bastante, para empezar. */
export class Sight {
  visible = false;
  seen = false;
  private readonly watcher: IntersectionObserver;

  constructor(onChange: () => void) {
    this.watcher = new IntersectionObserver((entries) => {
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      this.visible = isIntersecting;
      this.seen = intersectionRatio > SEEN - 0.02;
      onChange();
    }, { threshold: [0, SEEN] });
  }

  watch(canvas: HTMLCanvasElement) {
    this.stop();
    this.visible = this.seen = false;
    this.watcher.observe(canvas);
  }

  stop() {
    this.watcher.disconnect();
  }
}
