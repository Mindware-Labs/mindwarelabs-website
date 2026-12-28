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

const place = (section: HTMLElement) => section.scrollIntoView({ behavior: "instant" });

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

function pass(event: MouseEvent) {
  /* Quien escuchó antes puede haberlo resuelto a su manera. */
  if (event.defaultPrevented || opensAside(event)) return;
  const link = event.currentTarget as HTMLAnchorElement;
  const { hash } = link;
  const section = sectionOf(hash);
  if (!section) return;
  event.preventDefault();
  const links = linksBeside(link);
  attend(event, links, change(hash, section));
}

const approach = ({ currentTarget }: Event) => tell((currentTarget as HTMLAnchorElement).hash, "approach");

/* Para un enlace a una sección de la misma página: `<a href="#faq" data-passage>`,
   o `bindPassage(link)` si además hace otra cosa. Lleva a ella sin mostrar el
   recorrido. Desde otra página, o sin JavaScript, el enlace funciona como siempre. */
export function bindPassage(link: HTMLAnchorElement) {
  link.addEventListener("click", pass);
  link.addEventListener("pointerenter", approach);
  link.addEventListener("focus", approach);
}
