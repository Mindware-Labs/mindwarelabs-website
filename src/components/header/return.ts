import { atOnce, register } from "../../scripts/passage/stops";

/* En un teléfono la portada son muchas pantallas. Al subir un poco, la cabecera
   vuelve con el menú. Al seguir bajando, se retira y deja leer. */

/* Lo que hay que subir para llamarla y bajar para despedirla, en píxeles. */
const CALL = 48;
const LEAVE = 12;

const SECTIONS = ["#top", "#projects", "#faq", "#contact"];

/* Con el teclado abierto, cada línea de pantalla es para el campo. */
const writing = () => document.activeElement?.matches("input, textarea") ?? false;

export function mountReturn(header: HTMLElement) {
  const narrow = window.matchMedia("(width < 48rem)");
  const { dataset } = header;
  const { scrollingElement: page } = document;
  /* Donde cambió el sentido por última vez. */
  let turn = window.scrollY;

  /* De nuevo en lo alto de la página, como parte de la portada. */
  const rest = () => {
    turn = window.scrollY;
    atOnce(header, () => {
      delete dataset.pinned;
      delete dataset.shown;
    });
  };

  const follow = () => {
    if (!narrow.matches) return;
    /* El rebote del final de la página no cuenta como subir. */
    const y = Math.min(window.scrollY, page!.scrollHeight - window.innerHeight);
    if (y <= 0) {
      turn = 0;
      delete dataset.pinned;
      delete dataset.shown;
      return;
    }
    if (dataset.pinned === undefined) {
      turn = y;
      if (y > window.innerHeight) atOnce(header, () => { dataset.pinned = ""; });
      return;
    }

    const shown = dataset.shown !== undefined;
    turn = shown ? Math.min(turn, y) : Math.max(turn, y);
    if (!shown && turn - y > CALL && !writing()) {
      turn = y;
      dataset.shown = "";
    } else if (shown && y - turn > LEAVE && y > window.innerHeight / 2 && !header.querySelector("[aria-expanded=true]")) {
      turn = y;
      delete dataset.shown;
    }
  };

  window.addEventListener("scroll", follow, { passive: true });
  narrow.addEventListener("change", rest);
  /* El teclado también llega a ella cuando está retirada. */
  header.addEventListener("focusin", () => { if (dataset.pinned !== undefined) dataset.shown = ""; });
  /* Al llegar a una sección por un enlace, el título se ve entero. */
  for (const hash of SECTIONS) register(hash, { arrive: rest });
}
