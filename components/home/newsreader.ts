import localFont from "next/font/local";

/* Cursiva editorial, reservada a la segunda frase de cada título. */
export const newsreader = localFont({
  src: "../../app/fonts/newsreader-latin-italic.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
  adjustFontFallback: "Times New Roman",
});
