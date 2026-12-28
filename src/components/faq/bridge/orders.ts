import type { Orders } from "./pull";

const seconds = (time: string) => (parseFloat(time) || 0) / (time.trim().endsWith("ms") ? 1000 : 1);

/* Las hojas de estilo deciden y aquí se obedece, como hace el signo. */
export function ordersOf(question: HTMLElement): Orders {
  const style = getComputedStyle(question);
  const read = (name: string) => style.getPropertyValue(name);
  return {
    near: Number(read("--near")) > 0,
    out: Number(read("--out")) > 0,
    shots: Number(read("--shots")),
    wait: seconds(read("--wait")),
  };
}

/* El texto señalado se acerca unos píxeles y el hilo nace donde esté. */
export const shiftOf = (question: HTMLElement) => parseFloat(getComputedStyle(question.firstElementChild!).translate) || 0;
