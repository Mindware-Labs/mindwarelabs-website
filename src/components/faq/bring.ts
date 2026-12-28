import { still } from "./state";

/* Aire que queda sobre la pregunta y bajo la figura, en píxeles. */
const AIR = 16;

/* En una columna, la respuesta de una pregunta que está abajo se abriría fuera de
   la pantalla. La página sube lo justo para verla entera, sin perder de vista la
   pregunta. Las medidas no esperan a que termine de abrirse. */
export function bring(item: HTMLElement) {
  const question = item.querySelector("[data-question]")!.getBoundingClientRect();
  const tall = (name: string) => item.querySelector<HTMLElement>(`[data-${name}]`)!.offsetHeight;
  const hidden = question.bottom + tall("copy") + tall("slot") + AIR - window.innerHeight;
  const top = Math.min(hidden, question.top - AIR);
  if (top > 0) window.scrollBy({ top, behavior: still() ? "instant" : "smooth" });
}
