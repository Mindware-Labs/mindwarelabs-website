import localFont from "next/font/local";

/* Cursiva editorial, reservada a la segunda frase de cada título y a la que
   abre un artículo o una respuesta. Se reparte en dos archivos como Geist: ver
   `app/layout.tsx`. */
const text = localFont({
  src: "../../app/fonts/newsreader-latin-italic-text.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
  adjustFontFallback: "Times New Roman",
});

const more = localFont({
  src: "../../app/fonts/newsreader-latin-italic-more.woff2",
  variable: "--font-newsreader-more",
  weight: "200 800",
  style: "italic",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+A2-A8, U+AC-B6, U+B8-B9, U+BC-BE, U+C0, U+C2-C8, U+CA-CC, U+CE-D0, U+D2, U+D4-D6, U+D8-D9, U+DB, U+DD-E0, U+E2-E8, U+EA-EC, U+EE-F0, U+F2, U+F4-F9, U+FB, U+FD-FF, U+102, U+131, U+152-153, U+2BC, U+2C6, U+2DA, U+2DC, U+300, U+304, U+309, U+323, U+201A, U+201E, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2215" }],
});

export const newsreader = { variable: `${text.variable} ${more.variable}` };
