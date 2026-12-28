/* Imágenes de los proyectos.

     node scripts/projects/assets.mjs carpeta-de-capturas

   La carpeta contiene `<proyecto>-web.png` (escritorio, 3840 × 2400) y, si el
   artículo lleva teléfono, `<proyecto>-phone.png` (390 × 844 a densidad 2).
   Basta con las que cambian. Un proyecto sin teléfono necesita además un recorte
   vertical, para verse en el muro desde un móvil: su zona está en `closeUps`. De cada una salen un AVIF por ancho y un WebP de
   reserva. Partir siempre del PNG: un AVIF que sale de otro pierde detalle. */

import { readdirSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const output = fileURLToPath(new URL("../../public/media/projects/", import.meta.url));
const source = process.argv[2];
if (!source) throw new Error("Falta la carpeta de capturas.");

/* El navegador suaviza la captura al ajustarla al panel. Este enfoque lo
   compensa sin dejar halos en el texto. */
const focus = { sigma: 0.8, m1: 0.8, m2: 0.8 };

const web = {
  sizes: [960, 1280, 1680, 2200, 2880, 3840].map((width) => [width, `-${width}`]),
  fallback: 1920,
  render: (image) => image.sharpen(focus),
  quality: { avif: 80, webp: 88 },
};

const phone = {
  sizes: [[260, ""], [520, "@2x"]],
  fallback: 520,
  render: (image) => image,
  quality: { avif: 62, webp: 84 },
};

/* Zonas de 4:5 sobre la captura de 3840 × 2400. */
const closeUps = {
  "center-quest-web": { left: 160, top: 20, width: 1500, height: 1875 },
  "operaciones-web": { left: 742, top: 160, width: 1500, height: 1875 },
};

for (const file of readdirSync(source).filter((name) => /-(web|phone)\.png$/.test(name))) {
  const { name } = parse(file);
  const { sizes, fallback, render, quality } = name.endsWith("-phone") ? phone : web;
  const at = (width) => render(sharp(join(source, file)).resize({ width }));
  const [webp, ...avif] = await Promise.all([
    at(fallback).webp({ quality: quality.webp, effort: 6, smartSubsample: true }).toFile(join(output, `${name}.webp`)),
    ...sizes.map(([width, suffix]) =>
      at(width).avif({ quality: quality.avif, effort: 6, chromaSubsampling: "4:4:4" }).toFile(join(output, `${name}${suffix}.avif`))),
  ]);
  if (closeUps[name]) await Promise.all([640, 1040].map((width) =>
    sharp(join(source, file)).extract(closeUps[name]).resize({ width }).sharpen(focus)
      .avif({ quality: 80, effort: 6, chromaSubsampling: "4:4:4" }).toFile(join(output, `${name.replace(/-web$/, "-close")}-${width}.avif`))));
  console.log(`${name}  AVIF ${avif.map(({ width, size }) => `${width}: ${size}`).join(", ")}  WebP ${webp.size}`);
}
