import Image from "next/image";
import brainPoster from "@/public/media/hero/brain-poster.webp";
import styles from "./brain.module.css";

/* Póster del cerebro y recuadro donde lo dibuja el escenario de partículas
   (components/matter). Con WebGL, el escenario releva al póster. */
export function BrainVisual() {
  return (
    <div className={styles.visual} aria-hidden="true">
      {/* Cuatro cortes por profundidad del modelo, de atrás hacia delante.
          Su entrada es independiente de la descarga de la escena. */}
      <div className={styles.formation}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div data-hero-stage data-matter="brain" className={styles.stage}>
        <div className={`${styles.layer} ${styles.posterLayer}`}>
          {/* En móvil basta la versión de 800 px. El WebP original queda como
              reserva sin AVIF y no se recomprime: diluiría las partículas
              más pequeñas. */}
          <picture>
            <source type="image/avif" media="(width < 35rem), (height <= 34rem) and (pointer: coarse)" srcSet="/media/hero/brain-poster-800.avif" />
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
      </div>
    </div>
  );
}
