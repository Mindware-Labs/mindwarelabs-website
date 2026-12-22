import type { StaticImageData } from "next/image";
import styles from "./showcase.module.css";

export type Shot = { avif: StaticImageData; avif2x: StaticImageData; webp: StaticImageData };

type Props = {
  web: Shot;
  /* Solo se ve en la ficha, donde no tapa lo importante. */
  phone?: Shot;
  /* Dirección pública. Los sistemas internos no la llevan. */
  address?: string;
  ground: "mist" | "plum" | "deep";
  dark?: boolean;
};

/* Captura ya comprimida. Se importa para que su dirección cambie con el
   contenido y no pase por el optimizador. */
function Capture({ avif, avif2x, webp }: Shot) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${avif.src} 1x, ${avif2x.src} 2x`} />
      <img src={webp.src} width={webp.width} height={webp.height} alt="" loading="lazy" draggable={false} />
    </picture>
  );
}

/* La misma composición sirve a la tarjeta y a la ficha: la ventana
   se ve entera en ambas y el teléfono se suma en la ficha. */
export function Showcase({ web, phone, address, ground, dark }: Props) {
  return (
    <div className={`${styles.scene} ${styles[ground]}`} data-phone={phone ? "" : undefined}>
      <div className={styles.window} data-dark={dark ? "" : undefined}>
        <div className={styles.bar}>
          <i /><i /><i />
          {address && <span>{address}</span>}
        </div>
        <Capture {...web} />
      </div>
      {phone && (
        <div className={styles.phone}>
          <Capture {...phone} />
        </div>
      )}
    </div>
  );
}
