import { mountDrag } from "./drag";
import { mountKeys } from "./keys";
import { LIST } from "./list";
import { anchored, mountScrollTurn } from "./scroll-turn";
import { mountSupply } from "./supply";
import { aim, closest, openerOf, shoot } from "./turn";

/* También Atrás sin caché debe recuperar este panel desde el HTML. */
function remember(slug: string) {
  const url = new URL(location.href);
  url.searchParams.set("project", slug);
  history.replaceState(history.state, "", url);
}

/* Al volver de un artículo ningún botón queda señalado. El foco espera en el
   título, sin contorno: con Tab se sigue por «Ver detalles». */
const restFocus = (root: HTMLElement) => root.querySelector("h2")?.focus({ preventScroll: true });

/* El proyecto se forma una sola vez, al llegar a la sección. */
function revealOnArrival(root: HTMLElement) {
  const arrival = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrival.disconnect();
    root.dataset.seen = "";
  }, { threshold: 0.35 });
  arrival.observe(root.querySelector("[data-wall]")!);
}

/* El muro gira con el desplazamiento de la página. También responde a los
   puntos, el arrastre y el teclado. En la lista del teléfono solo se abren los
   proyectos: lo demás es la propia página. Escribe sobre el HTML que llegó del servidor. */
export function mountWall(root: HTMLElement) {
  const initial = Number(root.style.getPropertyValue("--at"));
  const returning = root.dataset.seen !== undefined;
  const { position, goTo } = mountScrollTurn(root, initial, returning);
  const step = (by: number) => goTo(position() + by);
  const list = matchMedia(LIST);

  /* Atrás puede recuperar la página tal como quedó, con el enlace enfocado. */
  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted && root.contains(document.activeElement)) restFocus(root);
  });
  if (returning) anchored(() => {
    root.closest("section")!.style.scrollMarginTop = "";
    restFocus(root);
  });
  else revealOnArrival(root);

  mountSupply(root, list);
  mountKeys(root, step, list);
  const endsDrag = mountDrag(root, {
    follow: (offset) => root.style.setProperty("--at", (position() - offset).toFixed(4)),
    settle: step,
  }, list);

  root.addEventListener("pointerover", ({ target }) => aim(root, position(), closest(target!, "stop")));
  root.addEventListener("pointerleave", () => aim(root, position(), null));
  root.addEventListener("click", (event) => {
    if (endsDrag(event.detail)) return;
    const target = event.target as Element;
    /* En la lista, el proyecto pulsado pasa a ser el actual: su captura es la que
       viaja al artículo. Su nombre también lo abre. */
    const chosen = list.matches ? closest(target, "panel") ?? closest(target, "note") : null;
    if (chosen) goTo(Number(chosen.dataset.panel ?? chosen.dataset.note));
    const control = target.closest<HTMLElement>("[data-turn], [data-note] a");
    if (control) shoot(control);

    const opener = closest(target, "open");
    if (opener) {
      if (!(event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) remember(opener.dataset.slug!);
      return;
    }
    const arrow = closest(target, "turn");
    if (arrow) return step(Number(arrow.dataset.turn));
    const stop = closest(target, "stop");
    if (stop) return goTo(Number(stop.dataset.stop));
    const panel = target.closest("h3") ? chosen : closest(target, "panel");
    if (!panel) return;
    /* A un lado, pasa delante. Delante, abre los detalles con la misma
       pulsación: con Ctrl o ⌘ también se abre otra pestaña. */
    if (panel.dataset.active === undefined) goTo(Number(panel.dataset.panel));
    else openerOf(root)?.dispatchEvent(new MouseEvent("click", event));
  });
}
