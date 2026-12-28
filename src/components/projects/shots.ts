import type { ImageMetadata } from "astro";
import type { ProjectKey } from "@/lib/projects";

/* Capturas de los proyectos. Se generan con scripts/projects/assets.mjs. */
const avifs = import.meta.glob<string>("@/assets/projects/*.avif", { query: "?url", import: "default", eager: true });
const webps = import.meta.glob<ImageMetadata>("@/assets/projects/*.webp", { import: "default", eager: true });

/* Un AVIF por ancho en píxeles y un WebP de reserva. */
export type Shot = { avif: Record<number, string>; webp: ImageMetadata };

/* El muro y el artículo piden el mismo archivo para no descargarlo dos veces.
   El ancho supera al del panel: así queda nítido en cualquier densidad. */
export const webSizes = "(width >= 60rem) 80vw, 100vw";

const WIDTHS = [960, 1280, 1680, 2200, 2880, 3840];

function take<File>(files: Record<string, File>, name: string) {
  const file = files[`/src/assets/projects/${name}`];
  if (!file) throw new Error(`Falta la captura ${name}`);
  return file;
}

const web = (name: string): Shot => ({
  avif: Object.fromEntries(WIDTHS.map((width) => [width, take(avifs, `${name}-web-${width}.avif`)])),
  webp: take(webps, `${name}-web.webp`),
});

const phone = (name: string): Shot => ({
  avif: { 260: take(avifs, `${name}-phone.avif`), 520: take(avifs, `${name}-phone@2x.avif`) },
  webp: take(webps, `${name}-phone.webp`),
});

export const projectShots: Record<ProjectKey, { web: Shot; phone?: Shot }> = {
  centerQuest: { web: web("center-quest") },
  manosQueAyudan: { web: web("manos-que-ayudan"), phone: phone("manos-que-ayudan") },
  fdi: { web: web("fdi"), phone: phone("fdi") },
  operations: { web: web("operaciones") },
  requests: { web: web("solicitudes"), phone: phone("solicitudes") },
};
