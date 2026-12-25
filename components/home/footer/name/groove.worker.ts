import { grooveOf, type Placed } from "./groove";

/* Medir cada píxel del nombre ocupa entre 50 y 100 ms. Aquí no detiene nada. */
self.onmessage = ({ data: { width, height, words } }: MessageEvent<{ width: number; height: number; words: readonly Placed[] }>) => {
  const groove = grooveOf(width, height, words);
  self.postMessage(groove, { transfer: [groove.buffer] });
};
