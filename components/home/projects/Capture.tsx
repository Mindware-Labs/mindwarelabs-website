import type { StaticImageData } from "next/image";

export type Shot = { avif: StaticImageData; avifMedium?: StaticImageData; avif2x: StaticImageData; webp: StaticImageData };

type Props = Shot & { width: number; sizes: string; eager?: boolean };

/* Captura ya comprimida. Se importa para que su dirección cambie con el
   contenido y no pase por el optimizador. */
export function Capture({ avif, avifMedium, avif2x, webp, width, sizes, eager = false }: Props) {
  const sources = [[avif, 1], [avifMedium, 1.5], [avif2x, 2]] as const;
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={sources.flatMap(([image, density]) => image ? `${image.src} ${width * density}w` : []).join(", ")}
        sizes={sizes}
      />
      <img src={webp.src} width={webp.width} height={webp.height} alt="" loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} draggable={false} />
    </picture>
  );
}
