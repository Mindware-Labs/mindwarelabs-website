import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/* tailwind-merge tiene que conocer los tokens propios de app/globals.css. Sin
   esto toma `text-label` por un color y lo borra al combinarlo con
   `text-primary-foreground` (comprobado). Al añadir un token de tamaño,
   espaciado, contenedor o sombra en globals.css, añadirlo también aquí.
   .home-hero solo remapea colores existentes y conserva sus utilidades. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "headline", "title", "lead", "body", "body-sm", "label", "caption", "data"],
      spacing: ["gutter", "grid", "section", "section-head"],
      container: ["page", "wide", "text"],
      shadow: ["overlay"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
