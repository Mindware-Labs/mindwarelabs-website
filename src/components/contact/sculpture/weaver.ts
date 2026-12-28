import { Errand } from "../../../scripts/errand";
import type { Fabric } from "./fabric/loom";
import { fits, type Place } from "./place";

/* Encarga el tejido a un worker y se queda con el último. */
export class Weaver {
  /* La medida del tejido que se está dibujando. */
  woven: Place | null = null;
  private wanted: Place | null = null;
  private readonly errand: Errand<Place, Fabric>;

  constructor(onReady: (fabric: Fabric) => void, onFail: () => void) {
    this.errand = new Errand(
      () => new Worker(new URL("./fabric/weave.worker.ts", import.meta.url), { type: "module" }),
      (fabric, place) => {
        this.woven = place;
        onReady(fabric);
      },
      onFail,
    );
  }

  /* Mientras llega el nuevo, sirve el anterior: solo cambia de escala. */
  ask(place: Place) {
    if (this.wanted && fits(this.wanted, place)) return;
    this.wanted = place;
    this.errand.ask(place);
  }

  stop() {
    this.errand.stop();
  }
}
