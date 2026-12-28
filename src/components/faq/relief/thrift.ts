import { FramePacer } from "../../brain/scene/frame-pacer";

/* Si el equipo no llega a 45 fotogramas por segundo, el movimiento se dibuja
   con menos muestras. En reposo siempre están todas. */
export class Thrift {
  private readonly pacer = new FramePacer();
  private slow = false;

  measure(delta: number, moving: boolean) {
    this.slow ||= this.pacer.measure(delta);
    return moving && this.slow;
  }
}
