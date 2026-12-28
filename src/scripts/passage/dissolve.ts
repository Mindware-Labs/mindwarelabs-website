import { drawn } from "./drawn";

/* Un cambio de vista en marcha: si aún se ve la anterior, cuándo acaba y cómo
   terminarlo en el acto. */
export type Dissolve = { leaving: () => boolean; finished: Promise<unknown>; skip: () => void };

/* Un cambio directo, ya terminado. */
export const DONE: Dissolve = { leaving: () => false, finished: Promise.resolve(), skip() {} };

/* Los tipos llegaron después que la API. Sin ellos no se distingue este cambio
   de los que hay entre el muro y los artículos. */
export const native = () => "startViewTransition" in document && "types" in ViewTransition.prototype;

const layersOf = (name: string) => document.getAnimations().filter(({ effect }) => effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith(name));

/* El navegador guarda la imagen de la vista actual, aplica el cambio sin
   mostrarlo y funde las dos. Los tiempos y la luz están en `passage.css`. Con
   `first`, la fusión espera a que la vista nueva esté dibujada. */
export function dissolve(update: () => void, first: boolean): Dissolve {
  let gone = false;
  const transition = document.startViewTransition({ types: ["passage"], update });
  const start = async () => {
    await transition.ready;
    if (first) {
      const layers = layersOf("::view-transition");
      for (const layer of layers) layer.pause();
      await drawn();
      /* Si mientras tanto ha empezado otro cambio, estas ya se cancelaron. */
      for (const layer of layers) if (layer.playState === "paused") layer.play();
    }
    await Promise.all(layersOf("::view-transition-old").map(({ finished }) => finished));
    gone = true;
  };
  /* Terminarla antes de tiempo rechaza sus promesas: no es un error. */
  start().catch(() => { gone = true; });
  return { leaving: () => !gone, finished: transition.finished, skip: () => transition.skipTransition() };
}

const OUT = { duration: 170, easing: "cubic-bezier(0.3, 0, 0.35, 1)" };
const IN = { duration: 380, easing: "cubic-bezier(0.24, 0.66, 0.22, 1)" };

/* Sin la API solo hay una vista: se apaga, cambia y se enciende sobre el mismo
   blanco. Las animaciones no dejan nada escrito en la página. */
export function fade(update: () => void, first: boolean): Dissolve {
  const { body } = document;
  /* Si interrumpe a otro fundido, parte de donde esté. */
  const from = Number(getComputedStyle(body).opacity);
  const before = body.getAnimations().filter(({ id }) => id === "passage");
  const out = body.animate({ opacity: [from, 0] }, { ...OUT, id: "passage", fill: "forwards" });
  for (const animation of before) animation.cancel();
  let entering: Animation | undefined;
  let gone = false;
  let skipped = false;

  const run = async () => {
    /* Una pestaña de fondo no anima: el reloj asegura la llegada. */
    const late = setTimeout(() => out.finish(), OUT.duration + 100);
    const left = await out.finished.then(() => true, () => false);
    clearTimeout(late);
    gone = true;
    /* Otro fundido ha tomado el relevo. */
    if (!left) return;
    try {
      update();
      if (first && !skipped) await drawn();
    } finally {
      if (!skipped) entering = body.animate({ opacity: [0, 1] }, { ...IN, id: "passage" });
      out.cancel();
    }
    await entering?.finished.catch(() => {});
  };
  const skip = () => {
    skipped = true;
    (entering ?? out).finish();
  };
  return { leaving: () => !gone, finished: run(), skip };
}
