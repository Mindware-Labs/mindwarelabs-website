import styles from "./brain.module.css";

/* Con puntero fino la entrada es de la escena, y el póster aguarda oculto con
   una animación retrasada (brain.module.css). Si la escena tarda, falla o no
   llega a ejecutarse, el póster aparece solo. */
function posterFade(stage: HTMLElement | null) {
  const poster = stage?.getElementsByClassName(styles.posterLayer)[0];
  return poster?.getAnimations?.()[0];
}

const delayOf = (fade: Animation) => fade.effect?.getTiming().delay ?? 0;

export type Entrance = "form" | "wait" | "still";

/* `form`: el póster no se ha visto y el grano puede formar la pieza.
   `wait`: el póster está apareciendo. `still`: ya se ve y se releva sin más. */
export function entranceOf(stage: HTMLElement | null): Entrance {
  const fade = posterFade(stage);
  if (!fade || fade.playState === "finished") return "still";
  return Number(fade.currentTime ?? 0) < delayOf(fade) ? "form" : "wait";
}

export function showPoster(stage: HTMLElement | null) {
  const fade = posterFade(stage);
  if (fade && entranceOf(stage) === "form") fade.currentTime = delayOf(fade);
}
