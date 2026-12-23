import type { FaqKey } from "@/lib/faq";
import { Drawing, type Draw } from "./drawing";
import { cost, existing, projects } from "./software";
import { errors, privacy, support, time } from "./service";
import { ramp } from "./shapes";

const scenes: Record<FaqKey, Draw> = { projects, existing, cost, time, privacy, errors, support };
const END = 4;

/* Sigue el reloj del relieve. El descanso y el movimiento reducido comparten
   el mismo fotograma. La retirada dura menos que la señal de la pregunta. */
export class Illustration extends Drawing {
  private draw?: Draw;
  private seconds = END;
  private fade = 0;
  private leaving = false;

  show(key: FaqKey, still: boolean) {
    this.energy = 0;
    this.draw = scenes[key];
    this.seconds = still ? END : 0;
    this.fade = still ? 1 : 0;
    this.leaving = false;
  }

  leave() {
    this.leaving = true;
  }

  step(delta: number, room: number) {
    if (!this.draw) return false;
    this.seconds = Math.min(END, this.seconds + delta);
    this.fade = this.leaving ? Math.max(0, this.fade - delta / 0.26) : ramp(0.06, 0.86, this.seconds);
    this.energy = Math.max(0, this.energy - 2.5 * delta);
    this.begin(room, this.seconds, this.fade);
    if (this.fade > 0) this.draw(this, this.seconds);
    return this.leaving ? this.fade > 0 : this.seconds < END || this.energy > 0;
  }
}
