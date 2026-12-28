import { FramePacer } from "../../brain/scene/frame-pacer";

/* Fotogramas sin desplazar la página para darla por quieta. */
const CALM = 6;
const LAST = 2;

/* El movimiento se dibuja con menos muestras en un teléfono, desde el principio, y
   en cualquier equipo que no llegue a 45 fotogramas por segundo. En reposo siempre
   están todas. */
export class Thrift {
  private readonly pacer = new FramePacer();
  private readonly touch = window.matchMedia("(pointer: coarse)").matches;
  private level = Number(this.touch);
  private place = NaN;
  private calm = 0;

  /* El escalón de este fotograma, o 0 si toca dibujar con todas las muestras. En un
     teléfono ese dibujo espera a que la página se detenga: trabaría el dedo. */
  measure(delta: number, moving: boolean) {
    if (this.level < LAST && this.pacer.measure(delta)) this.level++;
    const place = window.scrollY;
    this.calm = place === this.place ? this.calm + 1 : 0;
    this.place = place;
    return moving || (this.touch && this.calm < CALM) ? this.level : 0;
  }
}
