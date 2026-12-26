import { CHANNELS, PULSE_LIFE } from "./config";
import { type Impulse, nextImpulse, OPENING } from "./impulses";
import type { BrainPointer } from "./pointer";
import type { PulseReply, PulseRequest, WorkerRequest } from "./pulse.worker";

const TAP_RADIUS = 0.09;
const TAP_REACH = 0.62;
/* Los canales 0 y 1 son espontáneos. Los de pulsación empiezan aquí. */
const FIRST_TAP = 2;

type Projection = () => number[];

/* Reparte los impulsos entre los canales del shader. El recorrido se calcula
   en un worker, así que cada uno se pide antes de que le toque salir. */
export class Pulses {
  /* Llegada a cada muestra, un canal por componente. 255 es «nunca». */
  readonly arrival: Uint8Array;
  /* Segundos desde el inicio de cada canal. */
  readonly ages = new Float32Array(CHANNELS).fill(PULSE_LIFE + 1);

  private readonly pointer: BrainPointer;
  private readonly projection: Projection;
  private readonly worker: Worker;
  private readonly starts = new Array<number>(CHANNELS).fill(-Infinity);
  private upcoming = OPENING;
  private previous: Impulse | null = null;
  private upcomingDelay: Uint8Array | null = null;
  private tapDelay: Uint8Array | null = null;
  private slot = 1;
  private tapSlot = FIRST_TAP;
  private seenTaps: number;
  private time = 0;

  constructor(texels: number, pointer: BrainPointer, projection: Projection, onReply: () => void, onFailure: () => void) {
    this.pointer = pointer;
    this.projection = projection;
    this.arrival = new Uint8Array(texels * 4).fill(255);
    this.seenTaps = pointer.taps;
    this.worker = new Worker(new URL("./pulse.worker.ts", import.meta.url), { type: "module" });
    this.worker.onerror = onFailure;
    this.worker.onmessage = ({ data }: MessageEvent<PulseReply>) => {
      if (data.kind === "tap") this.tapDelay = data.delay ?? this.tapDelay;
      else {
        this.upcomingDelay = data.delay ?? new Uint8Array(0);
        /* Si el worker se retrasa, el impulso sale entero desde ahora. */
        if (this.upcoming !== OPENING) this.upcoming.start = Math.max(this.upcoming.start, this.time);
      }
      onReply();
    };
  }

  /* La proyección debe estar disponible desde aquí. */
  start(buffer: ArrayBuffer) {
    this.send({ kind: "surface", buffer });
    this.requestUpcoming();
  }

  /* El póster muestra el impulso de apertura: sin él no hay primer fotograma. */
  get opened() {
    return this.previous !== null || this.upcomingDelay !== null;
  }

  /* Si hay una pulsación recién hecha o su impulso sigue en la corteza. */
  get tapped() {
    return this.pointer.taps !== this.seenTaps || this.tapDelay !== null
      || this.ages.subarray(FIRST_TAP).some((age) => age < PULSE_LIFE);
  }

  /* Devuelve `true` si `arrival` cambió y hay que subirlo a la GPU. */
  update(time: number) {
    this.time = time;
    let changed = false;
    if (this.upcomingDelay && time >= this.upcoming.start) {
      const current = this.upcoming;
      this.write(this.slot, current.start, this.upcomingDelay);
      this.upcomingDelay = null;
      this.slot = 1 - this.slot;
      this.upcoming = nextImpulse(current, this.previous, PULSE_LIFE);
      this.previous = current;
      this.requestUpcoming();
      changed = true;
    }
    if (this.pointer.taps !== this.seenTaps) {
      this.seenTaps = this.pointer.taps;
      this.request("tap", this.pointer.tapX, -this.pointer.tapY, TAP_RADIUS, TAP_REACH);
    }
    if (this.tapDelay) {
      this.write(this.tapSlot, time, this.tapDelay);
      this.tapDelay = null;
      this.tapSlot = this.tapSlot + 1 < CHANNELS ? this.tapSlot + 1 : FIRST_TAP;
      changed = true;
    }
    for (let i = 0; i < CHANNELS; i++) this.ages[i] = Math.min(PULSE_LIFE + 1, time - this.starts[i]);
    return changed;
  }

  dispose() {
    this.worker.terminate();
  }

  private write(slot: number, start: number, delay: Uint8Array) {
    this.starts[slot] = start;
    for (let i = 0; i < delay.length; i++) this.arrival[i * 4 + slot] = delay[i];
  }

  private requestUpcoming() {
    const { x, y, reach } = this.upcoming;
    this.request("spontaneous", x * 2 - 1, 1 - y * 2, Infinity, reach);
  }

  private request(kind: PulseRequest["kind"], x: number, y: number, radius: number, reach: number) {
    this.send({ kind, x, y, radius, reach, matrix: this.projection() });
  }

  private send(message: WorkerRequest) {
    this.worker.postMessage(message);
  }
}
