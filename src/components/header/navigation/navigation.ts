import { bindPassage } from "../../../scripts/passage/passage";
import { opensAside, record } from "../../../scripts/travel";

/* La cabecera ya está en el principio: basta con subir lo poco que falte. */
function rise(event: MouseEvent) {
  if (opensAside(event)) return;
  event.preventDefault();
  if (location.hash) record("#top");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
}

/* Los enlaces del menú y el panel del teléfono, que se cierra con Escape, al
   elegir, al salir con el teclado, al tocar fuera o al pasar al ancho de
   escritorio. */
export function mountNavigation(nav: HTMLElement) {
  const toggle = nav.querySelector("button")!;
  const isOpen = () => toggle.ariaExpanded === "true";
  const setOpen = (open: boolean) => toggle.setAttribute("aria-expanded", String(open));

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  for (const link of nav.querySelectorAll("a")) {
    const here = link.hash === "#top";
    if (here) link.addEventListener("click", rise);
    else bindPassage(link);
    link.addEventListener("click", ({ defaultPrevented }) => {
      /* Si se abre en otra pestaña, el menú sigue como estaba. */
      if (!isOpen() || !defaultPrevented) return;
      setOpen(false);
      /* En las demás, el foco sigue en el título de la sección. */
      if (here) toggle.focus();
    });
  }

  nav.addEventListener("focusout", ({ relatedTarget }) => {
    if (isOpen() && !nav.contains(relatedTarget as Node | null)) setOpen(false);
  });
  window.matchMedia("(width >= 48rem)").addEventListener("change", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    event.preventDefault();
    setOpen(false);
    toggle.focus();
  });
  document.addEventListener("pointerdown", ({ target }) => {
    if (isOpen() && !nav.contains(target as Node)) setOpen(false);
  });
}
