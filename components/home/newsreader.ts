import localFont from "next/font/local";

/* Cursiva editorial: la segunda frase de los titulares y la que abre cada
   artículo. La clase la deja disponible dentro de una sección. */
export const newsreader = localFont({
  src: "../../app/fonts/newsreader-latin-italic.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
  adjustFontFallback: "Times New Roman",
});
