import { weave } from "./weave";

/* Tejer ocupa unas décimas en un teléfono: aquí no frena el desplazamiento. */
self.onmessage = ({ data: { gap, reach, cap } }: MessageEvent<{ gap: number; reach: number; cap: number }>) => {
  const fabric = weave(gap, reach, cap);
  self.postMessage(fabric, { transfer: [fabric.places.buffer, fabric.skins.buffer] });
};
