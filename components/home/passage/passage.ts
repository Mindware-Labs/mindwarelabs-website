import type { MouseEvent, SyntheticEvent } from "react";
import { focusOn, opensAside, record, sectionOf } from "../travel";
import { dissolve, DONE, fade, native } from "./dissolve";
import { attend, linksBeside } from "./presses";
import { tell } from "./stops";

/* El último cambio pedido. Los anteriores que aún no se hayan hecho se olvidan. */
let latest: symbol | null = null;
/* Lo que se sigue atendiendo al terminar, en milisegundos. */
const LINGER = 250;
/* Las secciones a las que ya se ha llegado así. */
const known = new Set<string>();

/* El desplazamiento suave (Motion.tsx) suelta la página antes de moverla. */
const place = (section: HTMLElement) => {
  window.dispatchEvent(new Event("pagehalt"));
  section.scrollIntoView({ behavior: "instant" });
};

function land(hash: string, section: HTMLElement) {
  record(hash);
  place(section);
  tell(hash, "arrive");
  focusOn(section, hash);
}

/* Lleva a la sección fundiendo la vista anterior con la nueva. */
function change(hash: string, section: HTMLElement) {
  const own = latest = Symbol();
  let landed = false;
  const update = () => {
    if (latest !== own) return;
    land(hash, section);
    landed = true;
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return DONE;
  }

  const passing = (native() ? dissolve : fade)(update, !known.has(hash));
  known.add(hash);
  const ended = new AbortController();
  const { signal } = ended;
  window.addEventListener("keydown", ({ key }) => { if (key === "Escape") passing.skip(); }, { signal });
  /* Atrás y Adelante mandan sobre un cambio que no ha llegado a hacerse. */
  window.addEventListener("popstate", () => {
    if (latest === own) latest = null;
    passing.skip();
  }, { signal });
  /* Al girar el teléfono, el navegador conserva la posición en reposo, pero no
     recién llegada. El alto no cuenta: cambia con la barra de direcciones. */
  const { innerWidth } = window;
  window.addEventListener("resize", () => { if (landed && window.innerWidth !== innerWidth) place(section); }, { signal });
  /* Chrome da el cambio por terminado antes de avisar de la nueva medida. */
  const end = () => setTimeout(() => ended.abort(), LINGER);
  passing.finished.then(end, end);
  return passing;
}

function pass(event: MouseEvent<HTMLAnchorElement>) {
  if (opensAside(event)) return;
  const { hash } = event.currentTarget;
  const section = sectionOf(hash);
  if (!section) return;
  event.preventDefault();
  const links = linksBeside(event.currentTarget);
  attend(event, links, change(hash, section));
}

const approach = ({ currentTarget }: SyntheticEvent<HTMLAnchorElement>) => tell(currentTarget.hash, "approach");

/* Para un enlace a una sección de la misma página: `<a href="#faq" {...passage}>`.
   Lleva a ella sin mostrar el recorrido. Desde otra página, o sin JavaScript, el
   enlace funciona como siempre. */
export const passage = { onClick: pass, onPointerEnter: approach, onFocus: approach };
