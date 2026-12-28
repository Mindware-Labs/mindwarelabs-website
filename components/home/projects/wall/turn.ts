import { nearestPosition, projectIndex } from "../rotation";

/* El giro escribe sobre el HTML que llegó del servidor: posición, lados y
   proyecto activo. El recorrido es una transición CSS hacia `--at`. */

type Name = "panel" | "note" | "stop" | "open" | "turn";

export const closest = (target: EventTarget, name: Name) => (target as Element).closest<HTMLElement>(`[data-${name}]`);

/* Enlace a los detalles del proyecto que está delante. */
export const openerOf = (root: HTMLElement) => root.querySelector<HTMLElement>("[data-note][data-active] [data-open]");

const countOf = (root: HTMLElement) => root.querySelectorAll("[data-panel]").length;

/* El trazo de una flecha o de un botón cruza una vez por pulsación. Aquí solo
   se cuentan: el recorrido es una transición CSS y dos seguidas lo alargan. */
export function shoot(control: HTMLElement) {
  control.style.setProperty("--shots", String(Number(control.style.getPropertyValue("--shots")) + 1));
}

/* La fibra encendida se adelanta hasta el punto señalado, por el mismo lado
   por el que girará el muro. Sin punto, vuelve al proyecto actual. */
export function aim(root: HTMLElement, position: number, stop: HTMLElement | null) {
  const rail = root.querySelector<HTMLElement>("[data-project-rail]");
  if (stop) rail?.style.setProperty("--aim", String(nearestPosition(Number(stop.dataset.stop), position, countOf(root))));
  else rail?.style.removeProperty("--aim");
}

/* Reubica solo los planos lejanos. En un salto de dos paradas hay que
   conservar ambos vecinos durante todo el recorrido. */
function placePanels(root: HTMLElement, position: number, next: number, index: number) {
  const direction = Math.sign(next - position);
  const panels = root.querySelectorAll<HTMLElement>("[data-panel]");
  for (const panel of panels) {
    const own = Number(panel.dataset.panel);
    const slot = nearestPosition(own, position + direction, panels.length);
    if (panel.style.getPropertyValue("--slot") !== String(slot)) panel.style.setProperty("--slot", String(slot));
    if (own === index) {
      delete panel.dataset.side;
      panel.toggleAttribute("data-reverse", direction < 0);
    } else {
      const side = slot < next ? "left" : "right";
      if (panel.dataset.side !== side) panel.dataset.side = side;
    }
  }
}

/* Pide la captura de un proyecto y las de sus dos vecinos. Ver `use-supply.ts`. */
export function supplyAround(root: HTMLElement, index: number) {
  const panels = root.querySelectorAll<HTMLElement>("[data-panel]");
  for (const step of [0, 1, -1]) panels[(index + step + panels.length) % panels.length].dataset.near ??= "";
}

function markActive(root: HTMLElement, index: number) {
  for (const item of root.querySelectorAll<HTMLElement>("[data-panel], [data-note], [data-stop]")) {
    const { panel, note, stop } = item.dataset;
    const active = Number(panel ?? note ?? stop) === index;
    item.toggleAttribute("data-active", active);
    if (stop && item.getAttribute("aria-pressed") !== String(active)) item.setAttribute("aria-pressed", String(active));
  }
  const status = root.querySelector("[data-status]");
  if (status) status.textContent = root.querySelector("[data-stop][data-active]")?.getAttribute("aria-label") ?? "";
}

/* Gira hasta un proyecto por el camino corto y devuelve la posición nueva. Si
   ya está delante, deja el muro en su sitio. */
export function turnTo(root: HTMLElement, position: number, target: number) {
  const count = countOf(root);
  const index = projectIndex(target, count);
  const next = nearestPosition(index, position, count);
  root.style.setProperty("--at", String(next));
  aim(root, position, null);
  if (next === position) return position;
  root.dataset.seen ??= "";
  root.dataset.touched ??= "";
  if (root.dataset.near === undefined) supplyAround(root, index);
  placePanels(root, position, next, index);
  markActive(root, index);
  return next;
}
