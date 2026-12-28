/* Recorrido de los impulsos, fuera del hilo principal. */

import { connect, type Graph, nearest, propagate, type Target } from "./pulse-graph";
import { decodeSurface, type Surface } from "./surface";

export type PulseRequest = Target & { kind: "spontaneous" | "tap"; reach: number };
export type WorkerRequest = { kind: "surface"; buffer: ArrayBuffer } | PulseRequest;
/* `delay` es nulo si no hay superficie bajo el punto pedido. */
export type PulseReply = { kind: PulseRequest["kind"]; delay: Uint8Array | null };

let surface: Surface | null = null;
let graph: Graph | null = null;

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  if (data.kind === "surface") {
    surface = decodeSurface(data.buffer);
    graph = connect(surface);
    return;
  }
  if (!surface || !graph) return;
  const source = nearest(surface, data);
  const delay = source < 0 ? null : propagate(surface.count, graph, source, data.reach);
  const reply: PulseReply = { kind: data.kind, delay };
  self.postMessage(reply, { transfer: delay ? [delay.buffer] : [] });
};
