import { buildBrainGeometry } from "@/components/home/brain/brain-geometry";
import { buildShape, SHAPES } from "./shapes";

/* Geometría fuera del hilo principal: el modelo del cerebro, las formas y la
   propagación de cada impulso. La página no se detiene mientras se calcula. */

export type StartMessage = { view: number[]; focal: number; light: boolean; points: string; mark: string; opening: { x: number; y: number; reach: number } };
export type WorkerRequest =
  | { type: "start"; options: StartMessage }
  | { type: "pulse"; id: number; reach: number; node?: number; x?: number; y?: number };
export type WorkerReply =
  | { type: "brain"; nodes: Float32Array<ArrayBuffer>; position: Float32Array<ArrayBuffer>; normal: Float32Array<ArrayBuffer>; data: Float32Array<ArrayBuffer>; index: Uint32Array<ArrayBuffer>; opening: Uint8Array }
  | { type: "shape"; index: number; place: Float32Array<ArrayBuffer>; grains: Float32Array<ArrayBuffer> }
  | { type: "pulse"; id: number; delays: Uint8Array }
  | { type: "failed" };

const scope = self as unknown as { postMessage: (reply: WorkerReply, transfer?: Transferable[]) => void; onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null };
let brain: ReturnType<typeof buildBrainGeometry> | null = null;

/* El símbolo del logo: la parte izquierda del archivo, sin el nombre. */
async function readMark(url: string) {
  try {
    const image = await createImageBitmap(await (await fetch(url)).blob());
    const canvas = new OffscreenCanvas(420, 420);
    const context = canvas.getContext("2d");
    const side = image.height * 0.76;
    context?.drawImage(image, image.width * 0.05, image.height * 0.12, side, side, 0, 0, 420, 420);
    image.close();
    return context?.getImageData(0, 0, 420, 420) ?? null;
  } catch {
    return null;
  }
}

async function start({ view, focal, light, points, mark, opening }: StartMessage) {
  const [raw, symbol] = await Promise.all([fetch(points).then((response) => response.arrayBuffer()), readMark(mark)]);
  brain = buildBrainGeometry(raw, view, focal);
  const { position, normal, data, index } = brain.particles;
  const nodes = brain.nodes.length / 3;
  const total = data.length / 4;
  /* En táctil se dibuja un cuarto de los granos, algo mayores. */
  const keep = (i: number) => !light || i < nodes || i >= nodes * 9 || (i - nodes) % 8 < 2;
  const drawn = light ? index.filter(keep) : index;
  scope.postMessage({
    type: "brain", nodes: brain.nodes, position, normal, data, index: drawn,
    opening: brain.propagate(brain.surfaceNode(opening.x, opening.y), opening.reach),
  }, [position.buffer, normal.buffer, data.buffer, drawn.buffer]);
  for (let shape = 1; shape < SHAPES.length; shape++) {
    const { place, grains } = buildShape(shape, total, nodes, keep, symbol, light);
    scope.postMessage({ type: "shape", index: shape, place, grains }, [place.buffer, grains.buffer]);
  }
}

scope.onmessage = ({ data }) => {
  if (data.type === "start") start(data.options).catch(() => scope.postMessage({ type: "failed" }));
  else if (brain) {
    const node = data.node ?? brain.surfaceNode(data.x ?? 0.5, data.y ?? 0.5);
    const delays = brain.propagate(node, data.reach);
    scope.postMessage({ type: "pulse", id: data.id, delays }, [delays.buffer]);
  }
};
