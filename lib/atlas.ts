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

/* ─────────────────────────────────────────────────────────────────────────
   EL RECORRIDO

   La lámina de arriba enseña las seis piezas y sus seis textos a la vez. Es
   correcta y es demasiada información de golpe: seis títulos, seis soluciones
   y seis problemas compiten por la misma mirada.

   El recorrido cuenta lo mismo de otra manera. El cerebro se queda ÍNTEGRO y,
   paso a paso, UNA pieza se separa del volumen, viaja hasta el corredor, se
   agranda, toma su color y presenta su capacidad. Al terminar vuelve a su
   sitio y sale la siguiente. Lo que sostiene la afirmación de que sigue siendo
   un solo cerebro no es un texto: son los haces de fibras que se estiran entre
   la pieza y el cuerpo y que nunca se sueltan.

   Al final las seis vuelven a la vez y el volumen se recompone, ya con los
   seis acentos encendidos: «un solo cerebro conectado» dicho con geometría.

   Todo el estado de la escena es función de UNA cantidad: el compás (beat).
   ───────────────────────────────────────────────────────────────────────── */

/** Estado completo de la escena en un instante. Lo escribe quien conduce
 *  (AtlasWalk o AtlasStatic) y lo lee el modelo en cada frame. */
export type AtlasStage = {
  /** Centro del volumen íntegro, en fracciones de la caja (x→derecha, y→abajo). */
  body: { x: number; y: number };
  /** Diámetro del volumen íntegro, en fracción del ANCHO de la caja. */
  diameter: number;
  /** Destino de cada pieza, en fracciones de la caja. */
  slots: { x: number; y: number }[];
  /** Por pieza: 0 = dentro del volumen, 1 = en su destino. */
  lift: number[];
  /** Por pieza: aumento sobre su tamaño natural (1 = ninguno). */
  zoom: number[];
  /** Por pieza: cuánto de su acento muestra [0..1]. */
  tint: number[];
  /** Por pieza: brillo [0..1]. El modelo lo acota por abajo con WEIGHT_FLOOR. */
  weight: number[];
  /** Ventana de desvanecido de una fibra estirada, en medios anchos de caja. */
  stretch: [number, number];
};

export function emptyStage(): AtlasStage {
  return {
    body: { x: 0.5, y: 0.5 },
    diameter: 0.3,
    slots: Array.from({ length: 6 }, () => ({ x: 0.5, y: 0.5 })),
    lift: new Array(6).fill(0),
    zoom: new Array(6).fill(1),
    tint: new Array(6).fill(0),
    weight: new Array(6).fill(1),
    stretch: [...DESKTOP_STRETCH] as [number, number],
  };
}

/* Suelo de brillo de una pieza que no es la protagonista. No es un valor de
   configuración: es la respuesta estructural a por qué se rehízo esta sección.
   Mientras ninguna pieza pueda bajar de aquí, es imposible que el conjunto
   vuelva a leerse «de una en una» por apagones. */
export const WEIGHT_FLOOR = 0.52;

/* ── Cuánto se agranda cada pieza ────────────────────────────────────────
   Los seis lóbulos no miden lo mismo: proyectados, el más ancho es 1.7× el más
   estrecho y el más plano tiene la mitad de alto que el más redondo. Con un
   aumento único, unos pasos pesarían visiblemente más que otros sin que eso
   dijera nada de la capacidad. Estos factores igualan la RAÍZ DEL ÁREA
   proyectada de las seis piezas, medidos rasterizando la nube real. */
const PIECE_ZOOM = [1.013, 0.935, 1.065, 0.921, 0.958, 1.152] as const;

export type WalkLayout = {
  /** Dónde se retira el cuerpo mientras una pieza está fuera. */
  body: { x: number; y: number };
  diameter: number;
  /** Aumento base de la pieza protagonista, antes de igualar tamaños. */
  zoom: number;
  /** Dónde se coloca la pieza que ha salido. `drop` es lo que DESCIENDE ese
   *  punto entre el primer paso y el último, y no se reparte en escalones por
   *  paso sino de forma continua con el compás: así, mientras el texto de un
   *  paso está quieto para poder leerse, la pieza sigue moviéndose con el
   *  scroll y nunca parece que la página se haya trabado. */
  slot: { x: number; y: number; drop: number };
  /** Pose del volumen íntegro: la de la entrada y la del cierre, que son la
   *  misma. La sección abre y cierra con el mismo plano y lo que cambia entre
   *  ellos es que al final el cerebro ya lleva los seis colores dentro. */
  whole: { body: { x: number; y: number }; diameter: number };
};

/* ── Escritorio ──────────────────────────────────────────────────────────
   El cuerpo se retira a la derecha y la pieza viaja al corredor central. La
   columna de texto ocupa el 40 % izquierdo de la caja y el corredor empieza
   después: medido sobre la nube real a 1152×800, la pieza más ancha —la 1, de
   318 px— deja 42 px de aire hasta el texto y 37 px hasta el cuerpo. Como
   TODAS las fibras unen puntos de las piezas, ninguna puede salir de la
   envolvente convexa de las dos, así que tampoco pueden cruzar el texto. El
   contraste no depende de un velo: es geometría.

   El punto de destino DESCIENDE 0.20 de la caja —160 px— a lo largo de los
   seis pasos, y lo hace de forma continua: el recorrido tiene dirección, no
   hay dos pasos con el mismo encuadre, y sobre todo la pieza se mueve durante
   todo el compás y no solo en los relevos. Los extremos, 0.37 y 0.57, están
   medidos: la pieza más alta cabe con holgura en los dos. */
export const WALK_DESKTOP: WalkLayout = {
  body: { x: 0.845, y: 0.45 },
  diameter: 0.27,
  zoom: 1.614,
  slot: { x: 0.575, y: 0.37, drop: 0.2 },
  whole: { body: { x: 0.78, y: 0.45 }, diameter: 0.34 },
};

/* ── Móvil ───────────────────────────────────────────────────────────────
   La misma idea girada: el cerebro ocupa la banda superior —el 42 % de la
   caja— y el texto va debajo. La banda es convexa y contiene las dos piezas,
   así que sigue siendo imposible que una fibra caiga sobre el texto. Medido a
   390×844: la pieza más ancha deja 105 px hasta la banda de texto.

   El descenso es menor que en escritorio porque la banda también lo es: aquí
   quien lleva el peso de la continuidad es el carril, que ocupa el ancho de la
   pantalla y avanza un segmento entero por paso. */
export const WALK_MOBILE: WalkLayout = {
  body: { x: 0.76, y: 0.145 },
  diameter: 0.42,
  zoom: 1.75,
  slot: { x: 0.28, y: 0.17, drop: 0.06 },
  whole: { body: { x: 0.5, y: 0.19 }, diameter: 0.62 },
};

/** Fracción de la caja que ocupa el texto: a la izquierda en escritorio, abajo
 *  en móvil. Vive aquí porque es el otro lado de la misma frontera. */
export const WALK_TEXT_WIDTH = 0.4;
export const WALK_TEXT_TOP = 0.42;

/* En un teléfono corto —360×640 sigue siendo un tamaño real— el panel más alto
   se queda a 24 px de tocar el borde de la banda, y basta una traducción algo
   más larga para que lo toque. La frontera no tiene por qué estar en el mismo
   sitio: lo único que la geometría exige es que quede por debajo de las piezas,
   y el punto más bajo que alcanza cualquiera de ellas está en 0.315 de la caja
   —medido—, así que 0.37 sigue dejando aire y devuelve 32 px al texto. */
export const WALK_TEXT_TOP_SHORT = 0.37;

/* En el recorrido solo hay UNA pieza fuera, así que todo cable estirado une la
   protagonista con el cuerpo, y ése es justamente el cable que hay que ver: es
   lo único que sostiene que la pieza sigue siendo parte del mismo cerebro. La
   ventana se abre por encima de cualquier viaje posible —el más largo mide
   1.15 medios anchos, en móvil, medido sobre la nube real— para que ningún haz
   se apague por distancia. Lo que sí se desgarra son las fibras que no
   pertenecen a un haz, y de eso se encarga `aKeep`. */
export const WALK_STRETCH: readonly [number, number] = [1.4, 2.2];

/* ── El compás ───────────────────────────────────────────────────────────
   Un compás por capacidad, más lo que ocupan la entrada y el cierre. La pieza
   `i` está fuera mientras el compás pasa por `i`, y los relevos ocurren en los
   medios: al cruzar i+0.5 una pieza vuelve mientras la siguiente sale, y
   durante ese cruce se ven las dos a medio camino, que es lo que hace que el
   recorrido parezca un solo movimiento continuo y no seis diapositivas.

   Los extremos están recortados a lo que de verdad ocurre algo, y eso es una
   decisión de usabilidad, no de ritmo. La primera pieza empieza a salir en
   −0.74: arrancar el recorrido en −0.8 hace que el instante en que la página
   deja de moverse —porque la sección se fija— coincida con el instante en que
   la escena empieza a moverse. Ese relevo es justamente donde se pierde la
   gente en una sección fijada («¿se ha trabado esto?»), y así no hay hueco.

   El titular no se pierde por empezar antes: la lámina entera se ve durante
   toda la pantalla de scroll ANTERIOR al pinchazo, con el cerebro íntegro y el
   texto quieto, así que para cuando el recorrido arranca ya está leído.

   Por el otro lado, la última pieza termina de volver en 5.74 y el cierre
   acaba de entrar en 5.62, de modo que soltar el pin en 6.05 deja el remate
   asentado un cuarto de compás y ni un píxel de scroll vacío después. */
const BEAT_FIRST = -0.8;
const BEAT_LAST = 6.05;

/** Compases que dura el recorrido: es lo que mide la pista de scroll. */
export const WALK_SPAN = BEAT_LAST - BEAT_FIRST;

export const beatAt = (progress: number) => BEAT_FIRST + progress * WALK_SPAN;

/** Progreso de scroll en el que la pieza `index` está en el centro de su compás. */
export const progressOfStep = (index: number) => (index - BEAT_FIRST) / WALK_SPAN;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* La pieza tarda más en salir y entrar que su texto en aparecer: si los dos
   cruzaran a la vez, el relevo se leería como un corte. Con el texto más seco
   (0.12) y la pieza más lenta (0.24), el titular ya está fijo cuando la pieza
   termina de colocarse.

   0.12 y no 0.15 porque el relevo del texto es el único momento en el que hay
   dos párrafos en pantalla, y cuanto más corto sea ese tramo menos posible es
   pararse justo ahí. No hace falta acortarlo más: los dos paneles se cruzan
   además separados 42 px en vertical, así que aun al 50 % se leen como uno
   subiendo y otro llegando, no como dos textos peleándose. */
const LIFT_EDGE = 0.24;
const PANEL_EDGE = 0.12;

/** Cuánto está fuera la pieza `index` en este compás. */
export const liftAt = (index: number, beat: number) =>
  smoothstep(index - 0.5 - LIFT_EDGE, index - 0.5 + LIFT_EDGE, beat) -
  smoothstep(index + 0.5 - LIFT_EDGE, index + 0.5 + LIFT_EDGE, beat);

/** Opacidad del panel de la capacidad `index`. */
export const panelAt = (index: number, beat: number) =>
  smoothstep(index - 0.5 - PANEL_EDGE, index - 0.5 + PANEL_EDGE, beat) -
  smoothstep(index + 0.5 - PANEL_EDGE, index + 0.5 + PANEL_EDGE, beat);

/* Entrada y cierre relevan con la MISMA curva que los seis pasos, y por eso
   son exactamente complementarios del panel vecino: en cualquier punto del
   scroll, las opacidades de los ocho paneles suman uno. Con una curva propia
   —más lenta, que era lo intuitivo— quedaba un tramo con el titular ya casi
   ido y la primera capacidad aún sin llegar. */
export const introAt = (beat: number) =>
  1 - smoothstep(-0.5 - PANEL_EDGE, -0.5 + PANEL_EDGE, beat);

/* El cierre releva al sexto panel con la misma regla que los demás relevos.
   Empezarlo más tarde —para «no solapar textos»— dejaba 0.3 compases con el
   panel anterior ya ido y el cierre aún sin llegar: 19 vh de scroll sin nada
   que leer, medido. Un relevo simétrico no solapa: cruza. */
export const finaleAt = (beat: number) =>
  smoothstep(5.5 - PANEL_EDGE, 5.5 + PANEL_EDGE, beat);

/** Cuánto ha avanzado el recorrido por la pieza `index`, para la barra de pasos. */
export const stepFillAt = (index: number, beat: number) =>
  Math.min(1, Math.max(0, beat - (index - 0.5)));

/** Escribe en `out` la escena que corresponde a este compás. */
export function stageAt(beat: number, layout: WalkLayout, out: AtlasStage) {
  const end = finaleAt(beat);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  /* Cuánto manda el volumen íntegro. No es una rampa aparte sino lo que sobra
     de la suma de los seis levantamientos, y eso lo hace EXACTO: como dos
     piezas vecinas se relevan con la misma curva complementaria, la suma vale
     1 durante todo el recorrido y solo baja a 0 cuando de verdad no hay nada
     fuera —al principio y al final—. Con una rampa propia, el cuerpo se movía
     a destiempo respecto a la pieza que todavía estaba volviendo. */
  let traffic = 0;
  for (let i = 0; i < 6; i++) {
    out.lift[i] = liftAt(i, beat);
    traffic += out.lift[i];
  }
  const whole = Math.min(1, Math.max(0, 1 - traffic));

  /* El destino desciende con el compás, no con el índice del paso. Los dos
     dan el mismo sitio en el centro de cada compás, pero solo el primero deja
     a la pieza moviéndose mientras su texto está quieto: sin eso, medio compás
     de cada dos era una escena congelada mientras el usuario scrolleaba. Y
     como el relevo lo comparten las dos piezas, la que llega entra por donde
     la que se va estaba saliendo. */
  const y =
    layout.slot.y +
    ((Math.min(5.5, Math.max(-0.5, beat)) + 0.5) / 6) * layout.slot.drop;

  for (let i = 0; i < 6; i++) {
    const lift = out.lift[i];
    out.zoom[i] = 1 + (layout.zoom * PIECE_ZOOM[i] - 1) * lift;
    /* El color solo lo tiene la pieza que ha salido; en la entrada el cerebro
       es tejido neutro y en el cierre lo llevan las seis a la vez. Ese es el
       arco entero de la sección dicho en una línea. */
    out.tint[i] = Math.max(lift, end);
    out.weight[i] = WEIGHT_FLOOR + (1 - WEIGHT_FLOOR) * Math.max(lift, whole);
    out.slots[i].x = layout.slot.x;
    out.slots[i].y = y;
  }

  out.body.x = lerp(layout.body.x, layout.whole.body.x, whole);
  out.body.y = lerp(layout.body.y, layout.whole.body.y, whole);
  out.diameter = lerp(layout.diameter, layout.whole.diameter, whole);
  out.stretch[0] = WALK_STRETCH[0];
  out.stretch[1] = WALK_STRETCH[1];
}
