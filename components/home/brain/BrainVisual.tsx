import Image from "next/image";
import brainPoster from "@/public/media/hero/brain-poster.webp";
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
   sin AVIF y no se recomprime: diluiría las partículas más pequeñas. */
function Poster() {
  return (
    <div className={`${styles.layer} ${styles.posterLayer}`}>
      <picture>
        <source type="image/avif" media="(width < 35rem), (height <= 34rem) and (pointer: coarse)" srcSet="/media/hero/brain-poster-960.avif" />
        <source type="image/avif" srcSet="/media/hero/brain-poster-1280.avif" />
        <Image
          src={brainPoster}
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
