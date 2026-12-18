import { Hero } from "@/components/home/Hero";

/* Home del rediseño. Por ahora solo el hero, que trae su propia cabecera: las
   dos comparten el tramo oscuro y la imagen de fondo. El copy sale de
   lib/translations.ts y el idioma de LangProvider. */
export default function Home() {
  return <Hero />;
}
