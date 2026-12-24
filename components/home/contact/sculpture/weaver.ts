import type { Fabric } from "./fabric/loom";
import { fits, type Place } from "./place";

/* Encarga el tejido a un worker y se queda con el último. */
export class Weaver {
  /* La medida del tejido que se está dibujando. */
  woven: Place | null = null;
  private readonly worker = new Worker(new URL("./fabric/weave.worker.ts", import.meta.url), { type: "module" });
  private wanted: Place | null = null;
  private pending = 0;

  constructor(onReady: (fabric: Fabric) => void, onFail: () => void) {
    this.worker.onerror = onFail;
    this.worker.onmessage = ({ data }: MessageEvent<Fabric>) => {
      this.pending--;
      if (this.pending) return;
      this.woven = this.wanted;
      onReady(data);
    };
  }

  /* Mientras llega el nuevo, sirve el anterior: solo cambia de escala. */
  ask(place: Place) {
    if (this.wanted && fits(this.wanted, place)) return;
    this.wanted = place;
    this.pending++;
    const { gap, reach, cap } = place;
    this.worker.postMessage({ gap, reach, cap });
  }

  stop() {
    this.worker.terminate();
  }
}
