import { calm } from "../calm";

/* Lo que se ensaya, en el orden en que aparece al bajar. */
const PANELS = ["[data-panel][data-active]", "[data-panel][data-side=right]"];
const PIECES = [
  ...PANELS, "[data-note][data-active]", "[data-project-rail]",
  "#contact form", "footer",
];

/* Gestos que terminan el ensayo: la página ya tiene algo que hacer. */
const GESTURES = ["scroll", "wheel", "touchstart", "pointerdown", "keydown", "visibilitychange"];

/* Milisegundos sin mover el puntero. Sobre el cerebro, la lente lo sigue. */
const STILL = 500;

/* El muro se ensaya como espera antes de llegar y, en el segundo paso, a la vista y
   girando: así se pintan también los cantos, los reflejos de los dos lados y el
   impulso de la línea mientras avanza. */
const TURN = 0.3;

/* Fotogramas seguidos en los que la pieza se corre, para que se repinte. La línea,
   medio píxel cada vez: entre dos píxeles, su fibra y los reflejos de las pantallas
   que giran comparten otro programa. Las demás, un píxel entero. */
const NUDGES = 6;

/* Lo que se ve de una pieza con imagen, en píxeles de alto. */
const SLIT = 2;

const bare = (node: HTMLElement) => {
  for (const part of [node, ...node.querySelectorAll("[id]")]) part.removeAttribute("id");
  return node;
};

/* Una copia dentro de copias vacías de sus antecesores: así hereda las mismas
   medidas y se pinta con los mismos programas que el original. `move` la mueve lo
   mínimo: repintar una parte encima de lo pintado usa otra variante de cada
   programa, y así pasa cuando algo se anima. */
function copyOf(piece: HTMLElement) {
  const own = bare(piece.cloneNode(true) as HTMLElement);
  let copy = own;
  let track: HTMLElement | undefined;
  for (let outer = piece.parentElement; outer && outer !== document.body && outer.tagName !== "MAIN"; outer = outer.parentElement) {
    const shell = bare(outer.cloneNode(false) as HTMLElement);
    if (shell.dataset.track !== undefined) track = shell;
    shell.style.position = "static";
    shell.append(copy);
    copy = shell;
  }
  const { content } = document.querySelector<HTMLTemplateElement>("template[data-rehearsal]")!;
  const stage = content.firstElementChild!.cloneNode() as HTMLElement;
  stage.inert = true;
  stage.ariaHidden = "true";
  stage.append(copy);
  /* De una pieza con imagen solo se ve una línea, a media altura. Chrome la prepara
     entera igualmente. Completa, contaría como el contenido más grande de la portada
     y retrasaría su LCP, aunque nadie la vea. */
  const frame = () => {
    if (!own.querySelector("img")) return;
    const { top, height } = own.getBoundingClientRect();
    const middle = Math.round(top + height / 2);
    stage.style.top = `${middle}px`;
    stage.style.height = `${SLIT}px`;
    copy.style.position = "relative";
    copy.style.top = `${-middle}px`;
  };
  /* Con `translate`, moverla no cuenta como un salto de la página (CLS). */
  const stride = own.dataset.projectRail === undefined ? 1 : 0.5;
  let animation = 0;
  const nudge = (step: number) => {
    own.style.translate = `${step * stride}px`;
    if (step < NUDGES) animation = requestAnimationFrame(() => nudge(step + 1));
    else animation = 0;
  };
  const move = () => {
    nudge(1);
    if (!track) return;
    track.dataset.seen = "";
    track.style.setProperty("--at", `${Number(track.style.getPropertyValue("--at")) + TURN}`);
  };
  const remove = () => {
    if (animation) cancelAnimationFrame(animation);
    stage.remove();
  };
  return { stage, frame, move, remove };
}

/* La primera vez que el navegador pinta una pieza, la gráfica prepara un programa
   por cada tipo de degradado, sombra y máscara, y mientras tanto no entrega
   fotogramas. Aquí se pintan sin que se vean, de una en una y con la página en
   calma, para que al bajar ya estén listos. Al primer gesto se deja. */
export async function rehearse(done: AbortController, delay = 0, panelsOnly = false) {
  const { signal } = done;
  if (signal.aborted || scrollY > 0 || document.hidden) return false;
  let moved = 0;
  for (const name of GESTURES) addEventListener(name, () => done.abort(), { capture: true, passive: true, signal });
  addEventListener("pointermove", ({ timeStamp }) => { moved = timeStamp; }, { passive: true, signal });

  if (delay) {
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(resolve, delay);
      signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
    });
  }
  if (signal.aborted) return false;
  await calm(signal);
  for (const name of panelsOnly ? PANELS : PIECES) {
    // Los fotogramas estables al final de una pieza sirven también de
    // entrada a la siguiente. Solo volvemos a esperar si se mueve el ratón.
    while (!signal.aborted && moved && performance.now() - moved < STILL) await calm(signal);
    if (signal.aborted) return false;
    const piece = document.querySelector<HTMLElement>(name);
    if (!piece) continue;
    const copy = copyOf(piece);
    signal.addEventListener("abort", copy.remove, { once: true });
    document.body.append(copy.stage);
    copy.frame();
    await calm(signal);
    if (signal.aborted) return false;
    copy.move();
    await calm(signal);
    if (signal.aborted) return false;
    signal.removeEventListener("abort", copy.remove);
    copy.remove();
  }
  done.abort();
  return true;
}
