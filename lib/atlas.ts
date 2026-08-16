/* ─────────────────────────────────────────────────────────────────────────
   Geometría del atlas: una sola fuente para el DOM y para el shader.

   La sección coloca seis bloques de texto con CSS y seis lóbulos de tejido con
   WebGL, y los dos tienen que caer en el mismo sitio. Si cada capa llevara sus
   propios números, se desincronizarían en el primer ajuste. Aquí las ranuras
   son FRACCIONES de la caja del atlas: el CSS las usa como porcentajes y el
   shader las convierte a NDC. Al ser estáticas no hay que medir nada en tiempo
   de ejecución —ni ResizeObserver, ni getBoundingClientRect, ni el riesgo de
   hidratación que eso arrastra.
   ───────────────────────────────────────────────────────────────────────── */

/** Una firma lumínica por disciplina. */
export const ACCENTS = [
  "#C6A7FF",
  "#65D8FF",
  "#748BFF",
  "#FF6BD6",
  "#8F6BFF",
  "#C8F4FF",
] as const;

export type Slot = { x: number; y: number };

/* ── Escritorio: lámina de disección ─────────────────────────────────────
   Dos columnas de lóbulos en un corredor central, tres filas. El texto vive
   FUERA del corredor, y ésa es la garantía de contraste: como todas las fibras
   unen lóbulos y el corredor es convexo, ninguna fibra puede salir de él. No
   hace falta ningún velo bajo el texto ni medir nada después.

   0.38/0.62 y no 0.36/0.64: el lóbulo más ancho mide 178 px con D = 300 sobre
   una caja de 1104, así que a 0.36 se acercaba a 15 px de la columna de texto.
   A 0.38 el hueco es de 37 px. Medido sobre la nube real (scratchpad).

   Las «y» son los centros de las tres filas de la rejilla de rótulos (1/6, 1/2,
   5/6): la pieza y su rótulo quedan a la misma altura porque comparten el
   número, no porque alguien los haya cuadrado a ojo. */
export const DESKTOP_SLOTS: readonly Slot[] = [
  { x: 0.38, y: 1 / 6 },
  { x: 0.62, y: 1 / 6 },
  { x: 0.38, y: 1 / 2 },
  { x: 0.62, y: 1 / 2 },
  { x: 0.38, y: 5 / 6 },
  { x: 0.62, y: 5 / 6 },
] as const;

/* Diámetro del volumen íntegro, en fracción del ancho de la caja. Con la caja
   de escritorio a 1104 px son 300 px de cerebro, y el lóbulo más ancho mide
   178 px: cabe en el corredor con 37 px de aire hasta la columna de texto.
   Medido sobre la nube real, no estimado. */
export const DESKTOP_DIAMETER = 0.272;

/* ── Móvil: espina ───────────────────────────────────────────────────────
   Los seis lóbulos bajan por el borde izquierdo unidos por su propio tejido y
   el texto va a su derecha. No es la versión pobre de la lámina: es la misma
   idea girada, y mantiene lo único que importa de verdad en un teléfono, que
   la pieza esté al lado de su texto y no a media pantalla de distancia. */
export const MOBILE_SLOTS: readonly Slot[] = [0, 1, 2, 3, 4, 5].map((i) => ({
  x: 0.15,
  y: (i + 0.5) / 6,
}));

/* A 390 px de ancho son 203 px de cerebro y lóbulos de 55–120 px: quedan 22 px
   entre el borde derecho de la pieza más ancha y la columna de texto. */
export const MOBILE_DIAMETER = 0.52;

/* ── Qué lóbulo va a cada ranura ─────────────────────────────────────────
   Las seis piezas no se reparten por orden de índice. El agrupamiento deja
   entre 5 y 33 fibras entre cada par de lóbulos, y esas fibras se estiran
   cuando el atlas se abre: si dos piezas muy unidas caen en esquinas opuestas,
   sus fibras cruzan la lámina entera y lo que se ve es un aspa.

   Esta permutación es la que minimiza Σ(fibras × distancia entre ranuras) sobre
   las 720 posibles, calculada con la matriz de contacto real: 61.826 frente a
   70.446 de la identidad. El resultado es que los haces son cortos y se leen
   como tejido; los pares débiles son los únicos que cruzan.

   Índice = ranura (y por tanto capacidad); valor = lóbulo del .bin. */
export const LOBE_OF_SLOT = [1, 3, 5, 2, 0, 4] as const;

/* ── Hasta dónde aguanta una fibra estirada ──────────────────────────────
   En unidades de MEDIO ANCHO de la caja, no de medio alto. La diferencia
   importa: la proporción de la caja cambia entre lg y xl, y medido contra el
   alto los mismos haces pasarían de intactos a invisibles solo por eso. Contra
   el ancho, las distancias entre ranuras apenas se mueven.

   Distancias reales entre ranuras (xl 1104×585 / lg 961×625):
     vecina de al lado   0.480 / 0.480   → intacta
     vecina de arriba    0.353 / 0.434   → intacta
     diagonal            0.596 / 0.649   → a media luz
     saltando una fila   0.707 / 0.867   → apagada
     diagonal larga      0.855 / 0.991   → apagada
   Con la ventana en [0.50, 0.72] las dos proporciones dan el mismo dibujo:
   haces cortos entre piezas vecinas y nada cruzando la lámina entera. */
export const DESKTOP_STRETCH: readonly [number, number] = [0.5, 0.72];

/* En la espina las seis piezas comparten columna, así que la única distancia es
   vertical y en unidades de medio ancho sale enorme: 1.47 entre vecinas y 2.93
   saltando una. La ventana deja el tejido de la espina intacto y corta lo que
   la saltaría. */
export const MOBILE_STRETCH: readonly [number, number] = [1.6, 3.2];

/* Fracción del ancho de la caja que ocupa cada columna de texto. Lo que queda
   en medio es el corredor por el que viajan las piezas: 26.5 % a cada lado deja
   el corredor en [0.265, 0.735] y las piezas ocupan como mucho [0.299, 0.701]. */
export const DESKTOP_TEXT_WIDTH = 0.265;

/** En móvil el texto empieza aquí y las piezas bajan a su izquierda. */
export const MOBILE_TEXT_LEFT = 0.36;

/* Proporción de la caja (alto ÷ ancho). Los valores VIVOS son las clases
   `aspect-[…]` de AtlasSection —tienen que ser CSS para que el servidor sirva
   ya la caja del tamaño correcto y no haya salto al hidratar—; estos existen
   para el banco de calibración y para que quien cambie uno cambie el otro. */
export const DESKTOP_ASPECT_LG = 0.62;
export const DESKTOP_ASPECT_XL = 0.51;

/* La caja no puede ser más baja que el rótulo más alto por tres filas. Medido
   en el navegador con los doce textos en español, que es el peor caso: 175 px
   de rótulo a 1024 px de ancho —donde el título se parte en dos líneas— y
   165 px a 1280. De ahí 0.62 y 0.51, que dejan 24 y 23 px de margen. */
/* En móvil la sección es casi todo texto —seis rótulos de ~200 px—, así que no
   hay aire que quitar: la caja mide 1.417 px para 1.260 px de contenido. */
export const MOBILE_ASPECT = 4.05;
