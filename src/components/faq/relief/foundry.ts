import { Errand } from "../../../scripts/errand";
import type { Order } from "./figures/cast.worker";
import type { Cast } from "./figures/solids";

/* Encarga los cuerpos de las escenas a un worker, de una en una. Quien recibe
   una decide cuál es la siguiente. */
export class Foundry {
  /* Sin worker, los cuerpos se hacen en la página. */
  open = typeof Worker === "function";
  private busy = false;
  private readonly errand: Errand<Order, Cast>;

  constructor(onReady: (cast: Cast, order: Order) => void) {
    this.errand = new Errand(
      () => new Worker(new URL("./figures/cast.worker.ts", import.meta.url), { type: "module" }),
      (cast, order) => {
        this.busy = false;
        onReady(cast, order);
      },
      () => { this.open = false; },
    );
  }

  ask(order: Order) {
    if (!this.open || this.busy) return;
    this.busy = true;
    this.errand.ask(order);
  }

  close() {
    this.errand.stop();
  }
}
