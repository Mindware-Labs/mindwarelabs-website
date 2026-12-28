type Hire = () => Worker;

/* Encarga un cálculo a un worker, de uno en uno. Si llegan varios mientras
   trabaja, solo cuenta el último. Al acabar lo despide: en reposo no queda un
   hilo ocupando memoria. */
export class Errand<Order, Reply> {
  private readonly hire: Hire;
  private readonly onReady: (reply: Reply, order: Order) => void;
  private readonly onFail: () => void;
  private worker: Worker | null = null;
  private current: Order | null = null;
  private next: Order | null = null;

  constructor(hire: Hire, onReady: (reply: Reply, order: Order) => void, onFail: () => void) {
    this.hire = hire;
    this.onReady = onReady;
    this.onFail = onFail;
  }

  ask(order: Order) {
    if (this.current) {
      this.next = order;
      return;
    }
    this.current = order;
    this.worker ??= this.open();
    this.worker.postMessage(order);
  }

  stop() {
    this.worker?.terminate();
    this.worker = this.current = this.next = null;
  }

  private open() {
    const worker = this.hire();
    worker.onerror = () => {
      this.stop();
      this.onFail();
    };
    worker.onmessage = ({ data }: MessageEvent<Reply>) => {
      const { current, next } = this;
      this.current = this.next = null;
      /* Otra medida ya lo ha dejado viejo. */
      if (next) return this.ask(next);
      this.onReady(data, current!);
      /* Si al entregarlo llega otro encargo, sigue el mismo. */
      if (!this.current) this.stop();
    };
    return worker;
  }
}
