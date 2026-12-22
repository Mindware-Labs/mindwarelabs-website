import Image from "next/image";
import posterDesktop from "@/public/media/hero/brain-poster-1280.avif";
import posterMobile from "@/public/media/hero/brain-poster-960.avif";
import posterFallback from "@/public/media/hero/brain-poster.webp";
import { BrainStage } from "./BrainStage";
import styles from "./brain.module.css";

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
        <source type="image/avif" media="(width < 35rem), (height <= 34rem) and (pointer: coarse)" srcSet={posterMobile.src} />
        <source type="image/avif" srcSet={posterDesktop.src} />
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
    </div>
  );
}

export function BrainVisual() {
  return <BrainStage formation={<Formation />} poster={<Poster />} />;
}
