import type { FaqKey } from "@/lib/faq";
import { scenes } from "./scenes";
import { Workshop } from "./solids";

/* Las superficies no dependen de la medida: se piden una sola vez. */
export type Order = { key: FaqKey; gap: number; solids: boolean };

/* Construye los cuerpos de una escena fuera de la página. Los devuelve sin
   copiarlos, en el mismo orden en que la escena los pide. */
self.onmessage = ({ data: { key, gap, solids } }: MessageEvent<Order>) => {
  const make = new Workshop(gap);
  scenes[key].build(make);
  const cast = make.cast(solids);
  const lists = [...cast.clouds, ...cast.solids.flatMap(({ faces, lines }) => [faces, lines])];
  self.postMessage(cast, { transfer: [...new Set(lists.map(({ buffer }) => buffer))] });
};
