/* Lo que está abierto se lee y se escribe en el HTML: `data-open` manda y de
   él salen los atributos para lectores de pantalla y buscadores. */

/* La misma medida que separa los dos diseños en las hojas de estilo. */
export const TWO_COLUMNS = "(width >= 64rem)";

export const twoColumns = () => window.matchMedia(TWO_COLUMNS).matches;

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const still = () => window.matchMedia(REDUCED).matches;

export const itemsOf = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-item]")];

export const isOpen = (item: HTMLElement) => item.dataset.open !== undefined;

export const questionOf = (item: HTMLElement) => item.querySelector<HTMLElement>("[data-question]")!;

export function describe(root: HTMLElement) {
  const wide = twoColumns();
  for (const item of itemsOf(root)) {
    const question = questionOf(item);
    question.setAttribute("aria-expanded", String(isOpen(item)));
    /* Sin animación, la pregunta abierta en escritorio no tiene otra acción. */
    if (wide && isOpen(item) && (still() || root.hasAttribute("data-flat"))) question.setAttribute("aria-disabled", "true");
    else question.removeAttribute("aria-disabled");
  }
}

const seek = (part: Element, hidden: boolean) =>
  hidden ? part.setAttribute("hidden", "until-found") : part.removeAttribute("hidden");

/* El buscador también encuentra las respuestas cerradas. */
export function seal(root: HTMLElement) {
  if (!("onbeforematch" in root)) return;
  for (const item of itemsOf(root)) seek(item.querySelector("[data-answer]")!, !isOpen(item));
}

export function unseal(part: HTMLElement) {
  for (const closed of part.querySelectorAll("[hidden]")) closed.removeAttribute("hidden");
}

export function reveal(item: HTMLElement) {
  unseal(item);
  /* El navegador no calcula estilos dentro de lo oculto. Con esta lectura, la
     respuesta tiene de dónde partir y entra con su transición. */
  void item.offsetWidth;
  item.dataset.open = "";
}

/* De cada punto a la fibra, o al borde de la columna. En la fibra se enciende
   el tramo que va de la pregunta abierta al relieve. Se lee todo antes de
   escribir. */
export function measure(root: HTMLElement) {
  const fiber = root.querySelector<HTMLElement>("[data-fiber]")!;
  const { bottom, height } = fiber.getBoundingClientRect();
  const runs = itemsOf(root).map((item) => {
    const line = item.querySelector("[data-line]")!.getBoundingClientRect();
    const port = item.querySelector("[data-port]")!.getBoundingClientRect();
    return { item, top: line.top, run: port.left + port.width / 2 - line.left };
  });
  for (const { item, top, run } of runs) {
    item.style.setProperty("--run", `${run.toFixed(2)}px`);
    if (height && isOpen(item)) fiber.style.setProperty("--lit", ((bottom - top) / height).toFixed(4));
  }
}
