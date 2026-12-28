import type { Answers } from "./answers";
import { itemsOf, questionOf, twoColumns } from "./state";

const steps: Record<string, (index: number, last: number) => number> = {
  ArrowUp: (index) => index - 1,
  ArrowDown: (index) => index + 1,
  Home: () => 0,
  End: (_, last) => last,
};

const closest = (target: EventTarget | null, name: string) => (target as Element | null)?.closest<HTMLElement>(`[data-${name}]`);

/* Traduce ratón, dedo y teclado a lo que hacen las respuestas. */
export function listen(root: HTMLElement, answers: Answers, signal: AbortSignal) {
  const { bridge, landscape } = answers;
  const on = <K extends keyof HTMLElementEventMap>(type: K, handle: (event: HTMLElementEventMap[K]) => void) =>
    root.addEventListener(type, handle, { signal });

  on("click", ({ target }) => {
    const item = closest(target, "item");
    if (item && closest(target, "question")) answers.press(item);
  });

  /* ↑ y ↓ recorren la lista en dos columnas. En los extremos sigue la página. */
  on("keydown", (event) => {
    const step = steps[event.key];
    const question = closest(event.target, "question");
    if (!step || !question || !twoColumns()) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const items = itemsOf(root);
    const index = items.indexOf(closest(question, "item")!);
    const next = items[step(index, items.length - 1)];
    if (!next || next === items[index]) return;
    event.preventDefault();
    answers.open(next);
    questionOf(next).focus();
  });

  /* El navegador encontró un texto dentro de una respuesta cerrada. */
  on("beforematch", ({ target }) => answers.open(closest(target, "item")!));

  /* La fibra se inclina hacia la pregunta señalada o enfocada. */
  for (const type of ["pointerover", "pointerout", "pointerdown", "focusin", "focusout"] as const) {
    on(type, ({ target }) => { if (closest(target, "question")) bridge.wake(); });
  }

  /* Con el dedo se espera a que lo levante: si está desplazando la página, el
     navegador cancela el toque y el relieve no se mueve. */
  on("pointerdown", ({ clientX, clientY, pointerType }) => {
    if (pointerType === "mouse") landscape.touch(clientX, clientY, true);
  });
  on("pointerup", ({ clientX, clientY, pointerType }) => {
    if (pointerType !== "mouse") landscape.touch(clientX, clientY, true);
  });
  on("pointermove", ({ clientX, clientY, pointerType }) => {
    if (pointerType === "mouse") landscape.touch(clientX, clientY, false);
  });
}
