import Image from "next/image";
import posterDesktop from "@/public/media/hero/brain-poster-1280.avif?url";
import posterMobile from "@/public/media/hero/brain-poster-960.avif?url";
import posterDarkDesktop from "@/public/media/hero/brain-poster-dark-1280.avif?url";
import posterDarkMobile from "@/public/media/hero/brain-poster-dark-960.avif?url";
import posterFallback from "@/public/media/hero/brain-poster.webp";
import { BrainStage } from "./BrainStage";
import { STANDBY } from "./entrance";
import styles from "./brain.module.css";

/* Con puntero fino dibuja la escena, y el póster solo es la reserva. Si a este
   plazo no hay lienzo, se descarga para llegar a su fundido de los 2,4 s. */
const LIVE = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";
const SMALL = "(width < 35rem), (height <= 34rem) and (pointer: coarse)";
const DARK = "(prefers-color-scheme: dark)";
/* Sin JavaScript manda el dispositivo. Con él, el tema elegido. */
const chooseTheme = `
  document.querySelectorAll("source[data-dark]").forEach((source) => {
    source.media = document.documentElement.dataset.theme === "dark" ? source.dataset.dark : "not all";
  });
`;
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const requestLatePoster = `
  setTimeout(() => {
    const standby = document.querySelector("source[${STANDBY}]");
    if (standby && !document.querySelector(".${styles.canvas}[data-ready]")) standby.media = "not all";
  }, 1500);
`;

/* Cuatro cortes por profundidad del modelo, de atrás hacia delante. Su
   entrada es independiente de la descarga de la escena interactiva. */
function Formation() {
  return (
    <div className={styles.formation}>
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

/* En móvil basta la versión de 960 px. El WebP original queda como reserva
   sin AVIF y no se recomprime: diluiría las partículas más pequeñas.
   Se importan para que su dirección cambie con el contenido: así ninguna
   visita ve un póster anterior guardado en la caché. */
function Poster() {
  return (
    <div className={`${styles.layer} ${styles.posterLayer}`}>
      <picture>
        <source {...{ [STANDBY]: "" }} media={LIVE} srcSet={EMPTY} suppressHydrationWarning />
        <source type="image/avif" data-dark={SMALL} media={`${DARK} and (width < 35rem), ${DARK} and (height <= 34rem) and (pointer: coarse)`} srcSet={posterDarkMobile} suppressHydrationWarning />
        <source type="image/avif" data-dark="all" media={DARK} srcSet={posterDarkDesktop} suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: chooseTheme }} />
        <source type="image/avif" media={SMALL} srcSet={posterMobile} />
        <source type="image/avif" srcSet={posterDesktop} />
        <Image
          src={posterFallback}
          alt=""
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          className={styles.poster}
        />
      </picture>
      <script dangerouslySetInnerHTML={{ __html: requestLatePoster }} />
    </div>
  );
}

export function BrainVisual() {
  return <BrainStage formation={<Formation />} poster={<Poster />} />;
}
