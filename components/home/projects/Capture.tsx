import type { StaticImageData } from "next/image";

/* Un AVIF por ancho en píxeles y un WebP de reserva. */
export type Shot = { avif: Record<number, string>; webp: StaticImageData };

/* `eager` es la captura que se ve al abrir la página. */
type Props = Shot & { sizes: string; eager?: boolean };

/* Captura ya comprimida. Se importa para que su dirección cambie con el
   contenido y no pase por el optimizador. */
export function Capture({ avif, webp, sizes, eager = false }: Props) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={Object.entries(avif).map(([width, url]) => `${url} ${width}w`).join(", ")}
        sizes={sizes}
      />
      <img
        src={webp.src}
        width={webp.width}
        height={webp.height}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        fetchPriority={eager ? "high" : undefined}
        draggable={false}
      />
    </picture>
  );
}
