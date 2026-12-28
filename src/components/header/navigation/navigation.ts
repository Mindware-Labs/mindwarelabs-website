import { bindPassage } from "../../../scripts/passage/passage";
import { opensAside, record, sectionOf } from "../../../scripts/travel";

/* Cerca del principio basta con subir lo poco que falte. Desde más abajo, la
   página se funde con la portada, como con las demás secciones. */
function rise(event: MouseEvent) {
  if (opensAside(event) || window.scrollY > window.innerHeight) return;
  event.preventDefault();
  if (location.hash) record("#top");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
}

const mark = (links: Iterable<HTMLAnchorElement>, current: HTMLAnchorElement) => {
  for (const link of links) link.removeAttribute("aria-current");
  current.setAttribute("aria-current", "location");
};

/* La sección que se está viendo: la última que ha llegado a media pantalla. En un
   teléfono el menú también se abre lejos de la portada. */
function locate(links: NodeListOf<HTMLAnchorElement>) {
  const reached = ({ hash }: HTMLAnchorElement) => sectionOf(hash)!.getBoundingClientRect().top <= window.innerHeight / 2;
  mark(links, [...links].findLast(reached) ?? links[0]);
}

/* Los enlaces del menú y el panel del teléfono, que se cierra con Escape, al
   elegir, al salir con el teclado, al tocar fuera o al pasar al ancho de
   escritorio. */
export function mountNavigation(nav: HTMLElement) {
  const toggle = nav.querySelector("button")!;
  const links = nav.querySelectorAll("a");
  const isOpen = () => toggle.ariaExpanded === "true";
  const setOpen = (open: boolean) => toggle.setAttribute("aria-expanded", String(open));

  toggle.addEventListener("click", () => {
    if (!isOpen()) locate(links);
    setOpen(!isOpen());
  });
  for (const link of links) {
    const here = link.hash === "#top";
    if (here) link.addEventListener("click", rise);
    bindPassage(link);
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
  window.matchMedia("(width >= 48rem)").addEventListener("change", () => {
    setOpen(false);
    /* En escritorio la cabecera solo se ve en Inicio. */
    mark(links, links[0]);
  });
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
