import { physical } from "../../faq/relief/canvas";
import type { Placed } from "./groove";
import { labs, mindware } from "./letters";

/* Aire alrededor de las letras, en píxeles CSS, para que ningún borde se corte. */
const AIR = 2;

/* Las medidas del lienzo, en píxeles físicos, dónde va y las dos palabras. */
export type Layout = {
  width: number;
  height: number;
  words: Placed[];
  style: { transform: string; width: string; height: string };
  /* Dos medidas con la misma clave se dibujan igual. */
  key: string;
};

/* El lienzo cae en la rejilla de la pantalla: un píxel suyo es uno físico. */
export function layoutOf(host: HTMLElement): Layout | null {
  const density = window.devicePixelRatio;
  const box = host.getBoundingClientRect();
  if (!box.width) return null;
  const start = (side: number, scroll: number) => Math.floor((side + scroll - AIR) * density) / density - scroll;
  const [left, top] = [start(box.left, window.scrollX), start(box.top, window.scrollY)];
  const width = physical(box.right + AIR - left);
  const height = physical(box.bottom + AIR - top);
  const words = [...host.querySelectorAll("svg")].map((drawing, index): Placed => {
    const at = drawing.getBoundingClientRect();
    const word = [mindware, labs][index];
    return { word, x: (at.left - left) * density, y: (at.top - top) * density, scale: (at.width * density) / word.width };
  });
  return {
    width,
    height,
    words,
    style: { transform: `translate(${left - box.left}px, ${top - box.top}px)`, width: `${width / density}px`, height: `${height / density}px` },
    /* La sección anterior puede haber crecido una fracción de píxel. */
    key: [width, height, ...words.flatMap(({ x, y, scale }) => [x, y, scale * 100])].map(Math.round).join(),
  };
}
