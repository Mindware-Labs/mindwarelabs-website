import styles from "./brain.module.css";

/* Con puntero fino la entrada es de la escena, y el póster aguarda oculto con
   una animación retrasada (brain.module.css). Si la escena tarda, falla o no
   llega a ejecutarse, el póster aparece solo. */
function posterFade(stage: HTMLElement | null) {
  const poster = stage?.getElementsByClassName(styles.posterLayer)[0];
  return poster?.getAnimations?.()[0];
}

/* Mientras la escena está en camino, `picture` elige una imagen vacía y el
   póster no se descarga (BrainVisual.tsx). Al retirarla se pide el de verdad. */
export const STANDBY = "data-standby";

function requestPoster(stage: HTMLElement | null) {
  stage?.querySelector(`source[${STANDBY}]`)?.setAttribute("media", "not all");
}

function posterLoaded(stage: HTMLElement | null) {
  const image = stage?.querySelector("img");
  return Boolean(image?.complete && image.naturalWidth > 1);
}

const delayOf = (fade: Animation) => fade.effect?.getTiming().delay ?? 0;

export type Entrance = "form" | "wait" | "still";

/* `form`: el póster no se ha visto y el grano puede formar la pieza.
   `wait`: el póster está apareciendo. `still`: ya se ve y se releva sin más. */
export function entranceOf(stage: HTMLElement | null): Entrance {
  const fade = posterFade(stage);
  if (!posterLoaded(stage)) return "form";
  if (!fade || fade.playState === "finished") return "still";
  return Number(fade.currentTime ?? 0) < delayOf(fade) ? "form" : "wait";
}

export function showPoster(stage: HTMLElement | null) {
  requestPoster(stage);
  const fade = posterFade(stage);
  if (fade && Number(fade.currentTime ?? 0) < delayOf(fade)) fade.currentTime = delayOf(fade);
}
