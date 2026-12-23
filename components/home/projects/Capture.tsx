import type { StaticImageData } from "next/image";

/* Un AVIF por ancho en píxeles y un WebP de reserva. */
export type Shot = { avif: Record<number, StaticImageData>; webp: StaticImageData };

type Props = Shot & { sizes: string; eager?: boolean };

/* Captura ya comprimida. Se importa para que su dirección cambie con el
   contenido y no pase por el optimizador. */
export function Capture({ avif, webp, sizes, eager = false }: Props) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={Object.entries(avif).map(([width, image]) => `${image.src} ${width}w`).join(", ")}
        sizes={sizes}
      />
      <img src={webp.src} width={webp.width} height={webp.height} alt="" loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} draggable={false} />
    </picture>
  );
}
