---
name: Mindware Labs
description: Sitio del estudio de ingeniería de software Mindware Labs. Tinta como color principal y el morado de marca como secundario, sobre fondo claro.
colors:
  background: "#FFFFFF"
  foreground: "#1E1B22"
  card: "#FFFFFF"
  primary: "#1E1B22"
  primary-hover: "#302C35"
  primary-foreground: "#FFFFFF"
  secondary: "#7A3A8E"
  secondary-hover: "#522566"
  secondary-foreground: "#FFFFFF"
  secondary-soft: "#F8EDFB"
  secondary-soft-hover: "#EADFF0"
  secondary-soft-foreground: "#522566"
  secondary-border: "#EADFF0"
  secondary-border-hover: "#D9B8E6"
  muted: "#F5F4F7"
  muted-foreground: "#5B5563"
  subtle-foreground: "#716C79"
  accent: "#7A3A8E"
  accent-hover: "#522566"
  accent-foreground: "#FFFFFF"
  border: "#DDDAE1"
  border-strong: "#C4C0CA"
  input: "#958F9C"
  ring: "#7A3A8E"
  selection: "#D9B8E6"
  success: "#2E7D5B"
  success-soft: "#EFFBF4"
  success-border: "#BDE4CF"
  warning: "#875814"
  warning-soft: "#FFF6EC"
  warning-border: "#EFD4B6"
  error: "#B3261E"
  error-soft: "#FFF4F1"
  error-border: "#F9CDC7"
  info: "#7A3A8E"
  info-soft: "#F5F4F7"
  info-border: "#DDDAE1"
  hero-background: "#FFFFFF"
  hero-primary: "#FFFFFF"
  hero-primary-foreground: "#302C35"
  hero-foreground: "#302C35"
  hero-muted-foreground: "#5B5563"
  hero-subtle-foreground: "#716C79"
  hero-card: "#FFFFFF"
  hero-popover: "#FFFFFF"
  hero-secondary: "#7A3A8E"
  hero-secondary-hover: "#522566"
  hero-accent: "#7A3A8E"
  hero-border: "#DDDAE1"
  hero-title-rest: "#443E4B"
typography:
  display:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 2.4vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 1.4rem + 2vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.3125rem, 1.15rem + 0.7vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.04rem + 0.36vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.005em"
  body-sm:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "0em"
  caption:
    fontFamily: "Space Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.005em"
  data:
    fontFamily: "Space Mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "24": "96px"
  "32": "128px"
  gutter: "clamp(1.25rem, 0.55rem + 3vw, 3rem)"
  grid: "clamp(1rem, 0.7rem + 1.25vw, 2rem)"
  section-head: "clamp(2.5rem, 1.95rem + 2.3vw, 4rem)"
  section: "clamp(4.5rem, 2.9rem + 6.6vw, 9rem)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.subtle-foreground}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
  button-soft:
    backgroundColor: "{colors.secondary-soft}"
    textColor: "{colors.secondary-soft-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-soft-hover:
    backgroundColor: "{colors.secondary-soft-hover}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.error}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 18px"
  button-sm:
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 14px"
  button-lg:
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: "52px"
    padding: "0 22px"
  alert-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-error:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  alert-info:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.xl}"
    padding: "16px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 14px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: Mindware Labs

Este documento describe el sistema compartido y los valores implementados en `app/globals.css` y `components/ui/`. El muestrario vive en `/design-system` durante el desarrollo. [PRODUCT.md](PRODUCT.md) define el público y los datos verificados.

**Cabecera y hero de la portada.** Este tramo se está rehaciendo desde cero. Los valores de las tablas son la base de trabajo. Las decisiones locales pueden ajustar composición, escala, tipografía, luz, profundidad, movimiento y medidas de controles sin cambiar los estilos de las demás secciones.

## Overview

**Creative North Star: "La especificación anotada"**

El sistema general se inspira en un documento técnico impreso en tinta sobre papel claro. El morado de marca señala las acciones, los enlaces, la selección y el foco. En la portada el blanco domina el fondo y las superficies, el grafito violáceo da contraste al texto y el morado destaca la acción provisional.

La claridad manda sobre la impresión. El sitio le habla a quien decide la compra de software en su empresa, en inglés y en español, y tiene que leerse en una oficina de día, en un portátil o en el móvil entre reuniones: por eso es claro, de alto contraste y con una jerarquía que se entiende sin leer. Los tramos oscuros dan ritmo y peso a los momentos que lo merecen; no son un modo oscuro.

Evitar nebulosas, auroras, texto con degradado y etiquetas decorativas sobre los titulares. Mantener el fondo blanco del hero.

**Key Characteristics:**
- Tinta casi negra (#1E1B22) en el sistema general para texto, titulares, botón principal (`default`) y tramos oscuros.
- Morado de marca como color secundario: la acción de contacto, botones secundarios, seleccionados, enlaces y foco.
- Fondo blanco con superficies hundidas en gris tinta muy claro; ningún gris neutro puro.
- Space Grotesk en todo (titulares, texto, botones y navegación); Space Mono solo para datos, medidas y código.
- En los componentes de interfaz, usar bordes y capas tonales. Reservar la sombra de interfaz para elementos flotantes.
- Contraste WCAG AA verificado en cada par de colores, en claro y en oscuro.

## Colors

Los neutros de tinta y el morado forman la base general. Los estados y la portada tienen las paletas específicas descritas a continuación.

### Primary

- **Tinta** (#1E1B22, `ink-900`, el INK de la guía de marca): texto principal (`foreground`), botón principal (`primary`) y fondo de los tramos oscuros. Su hover es **Grafito** (#302C35, `ink-800`, `primary-hover`).
- **Blanco** (#FFFFFF): fondo de página (`background`), tarjetas (`card`) y texto sobre tinta (`primary-foreground`).

### Secondary

El morado de marca es el color secundario. Tiene dos familias de roles: `secondary` para los rellenos (botón de conversión y secundario sólido, botón `soft`, chips y estados seleccionados) y `accent` para el morado de línea (texto morado, subrayado de enlaces, foco y marcadores finos).

- **Amatista** (#7A3A8E, `plum-500`, el AMETHYST de marca): `secondary` (relleno del botón `secondary`, el de la acción de conversión, con texto blanco), `accent`, `ring` e `info`.
- **Morado Mindware** (#522566, `plum-700`, el PURPLE de marca): `secondary-hover`, `secondary-soft-foreground` y `accent-hover`.
- **Niebla** (#F8EDFB, `plum-50`, MIST): `secondary-soft`, fondo del botón `soft` y de lo seleccionado.
- **Lavanda** (#EADFF0, `plum-100`, LAVENDER): `secondary-border` y `secondary-soft-hover`.
- **Lila** (#D9B8E6, `plum-200`): `secondary-border-hover` y selección de texto (`selection`).
- **Amatista clara** (#9451AA, `plum-450`): `secondary` en los tramos oscuros, donde `plum-500` se queda en 2.3:1 sobre la tinta.

### Neutral

Rampa `ink`, con el matiz 305 de la tinta de marca y croma que se apaga hacia los extremos:

| Paso | Hex | Rol principal |
|---|---|---|
| ink-25 | #FAFAFC | Texto principal en tramos oscuros |
| ink-50 | #F5F4F7 | `muted` e `info-soft`: superficie hundida, secciones alternas |
| ink-100 | #EBE9EE | `primary-hover` en oscuro |
| ink-200 | #DDDAE1 | `border` e `info-border` |
| ink-300 | #C4C0CA | `border-strong`; texto secundario en oscuro |
| ink-350 | #A19CA8 | Texto tenue en oscuro |
| ink-400 | #958F9C | `input`: borde de campos (3.14:1) |
| ink-500 | #716C79 | `subtle-foreground`: placeholder y notas |
| ink-600 | #5B5563 | `muted-foreground`: texto secundario (el SLATE de marca); `border-strong` en oscuro |
| ink-700 | #443E4B | `border` e `info-border` en oscuro |
| ink-800 | #302C35 | `primary-hover`; tarjetas y `muted` en oscuro |
| ink-850 | #26232A | `info-soft` en oscuro |
| ink-900 | #1E1B22 | `foreground`, `primary`, fondo oscuro (el INK de marca) |
| ink-950 | #100E13 | Velo de los diálogos |

Rampa `plum`: 50 #F8EDFB · 100 #EADFF0 · 200 #D9B8E6 · 300 #C190D5 · 400 #AD74C3 · 450 #9451AA · 500 #7A3A8E · 700 #522566 · 900 #3D1A4E. Los pasos 50, 100, 400, 500 y 700 son la paleta oficial; 200, 300, 450 y 900 son tintes de ella. El secundario suave en oscuro usa tonos propios de croma contenido (ver Tramos oscuros).

### Estados

| Estado | Texto / icono | Fondo suave | Borde | En oscuro (texto · fondo · borde) |
|---|---|---|---|---|
| Éxito (`success`) | #2E7D5B | #EFFBF4 | #BDE4CF | #79CCA4 · #18251E · #224937 |
| Alerta (`warning`) | #875814 | #FFF6EC | #EFD4B6 | #F2B772 · #282016 · #523A1D |
| Error (`error`, alias `destructive`) | #B3261E | #FFF4F1 | #F9CDC7 | #EF8070 · #2B1E1C · #59342F |
| Información (`info`) | #7A3A8E (`plum-500`) | #F5F4F7 (`ink-50`) | #DDDAE1 (`ink-200`) | #C190D5 · #26232A · #443E4B |

Construcción: el fondo suave está a L 97.7% y el borde a L 88.5% en oklch, con el matiz del estado y croma bajo; en oscuro, a L 25% y L 37% (croma 0.022 y 0.055), dos puntos sobre la tinta. Así se leen como avisos teñidos y no como bloques de color. Información es neutra: el morado solo llega a su icono, para no convertir el acento en un estado más.

El WARNING de la guía de marca (#B7791F) no se usa en la web: como texto sobre blanco se queda en 3.6:1. #875814 es su variante accesible.

### Tramos oscuros

Una sección con `className="dark"` remapea todos los roles; el marcado de dentro no cambia. Valores en oscuro: `background` ink-900 · `card` y `muted` ink-800 · `foreground` ink-25 · `muted-foreground` ink-300 · `subtle-foreground` ink-350 · `primary` ink-25 con texto ink-900 y hover ink-100 · `secondary` plum-450 con texto blanco y hover plum-500 · `secondary-soft` #321F38 con hover #3E2745, texto plum-200 y borde #5F3C69 (hover #754A82) · `accent` plum-300 con texto ink-900 y hover plum-200 · `info-soft` ink-850 · `border` ink-700 · `border-strong` ink-600 · `input` ink-500 · `ring` plum-200 · `selection` plum-700 con texto blanco.

### Hero de portada

La cabecera y el hero comparten `.home-hero`. El blanco (#FFFFFF) es el color principal y de fondo. El texto usa grafito violáceo y la acción provisional hereda el morado del tema claro. La ilustración de partículas comparte la luz de estudio del fondo.

| Roles | Valor | Contraste sobre blanco |
|---|---|---|
| `foreground`, `primary-foreground` | #302C35 | 13,7∶1 |
| `--hero-title-rest` | #443E4B | 10,3∶1 |
| `muted-foreground` | #5B5563 | 7,2∶1 |
| `subtle-foreground` | #716C79 | 5,1∶1 |
| `secondary`, `accent`, `ring` | #7A3A8E | 7,4∶1 |
| `secondary-hover`, `accent-hover` | #522566 | 11,6∶1 |

El botón tiene texto blanco. La selección de texto conserva el fondo lavanda y la tinta del tema claro.

La portada usa el fondo Luz de marca y los controles de **Sinapsis** (`components/home/sinapsis/`). El botón conserva la pulsación con Enter y solo da respuesta visual hasta que exista la experiencia de contacto.

**Luz de marca.** El fondo conserva el blanco de la columna de lectura. La luz superior toma un matiz más frío de la lavanda de marca y la zona inferior recoge un reflejo orquídea. Un filo de luz acompaña al haz diagonal cercano y se atenúa hacia el suelo. La reserva de blanco tras el cerebro y el reflejo horizontal alrededor de la sombra mantienen legibles las partículas durante la entrada.

**Apertura de la portada.** La luz y el logo abren la secuencia. Cada 140 ms entra un renglón del titular, seguido de la segunda frase, el párrafo y el botón. Todos suben sin recorte ni giro, con un recorrido cada vez menor. Los cuatro nodos y sus etiquetas coinciden con los cuatro primeros pasos del texto. El foco de teclado hace visible el control de inmediato. En frío se sincroniza la entrada con el primer dibujo del navegador cuando se dispone de Paint Timing. Sin JavaScript se conserva la secuencia CSS.

Los cuatro planos de partículas entran cada 70 ms. Los planos parten ampliados y separados en distintas direcciones. Las partículas ganan visibilidad mientras aún están dispersas y convergen hacia la silueta. En vertical, entre 35 y 44 rem, se limita el recorrido lateral para que la nube quepa en pantalla. Con el párrafo, a los 560 ms, empieza a aparecer el relieve del cerebro. El cerebro, la iluminación y el botón completan la entrada a la vez, a los 1,82 s. Cada cuadrante de `public/media/hero/brain-depth.webp` recoge una franja de profundidad, de atrás hacia delante y en orden de lectura. Se proyectan los 8.625 centros y una muestra del polvo por cada ocho granos, con cortes en z de vista de −3,5, −3,22 y −3. Si cambia la pose o el modelo, hay que regenerar la máscara junto con el fotograma inicial. El póster y el lienzo comparten la entrada para que la carga de WebGL no la reinicie. Con movimiento reducido se muestra directamente el fotograma estático.

**Sinapsis.** Lo fijo es lavanda y lo que se activa, amatista.

- *Barra.* Sin cápsula: nodos de 5 px sobre una fibra lavanda de 1 px que se desvanece en los extremos. Al cargar, la fibra se dibuja de izquierda a derecha en 560 ms y los nodos aparecen a su paso cada 140 ms. El anillo se reserva para la selección de otra opción. Al señalar otra opción con puntero o teclado, la ruta entre el nodo activo y el señalado se ilumina, creciendo siempre desde el activo. Al elegirla, un impulso recorre esa ruta en 300–680 ms según la distancia y dispara el nodo de destino. Un clic a mitad de viaje parte de donde va el impulso.
- *Opciones.* Space Grotesk 500 con espaciado de −0,012 em, entre 15 y 17 px según el logo. El peso no cambia entre estados, así que nada se desplaza. En sintonía con el botón, sin auras: la opción elegida se asienta en una píldora blanca maciza que se eleva sobre el ciclorama, con un filo de tinta al 6 % y una sombra corta teñida de ciruela. Queda anclada en su nodo: el borde inferior pasa por el centro del nodo. Al elegir otra opción, la píldora nueva se eleva cuando el impulso lleva el 62 % del viaje y se asienta con un leve ajuste de escala al llegar; la anterior baja. Al señalar aparece la misma píldora sin elevar, al 75 % (entera con teclado, para que el foco no se desvanezca), y el grafito entra en el texto desde el lado del nodo activo. El ciruela del texto sale de la opción anterior en el sentido del viaje y entra en la nueva desde el lado por el que llega el impulso. El foco de teclado dibuja la píldora (2 px en `ring`, separado 2 px). Con la luz de marca estática, las opciones inactivas superan 5,9∶1 sobre el fondo en los anchos probados entre 768 y 2560 px, en español e inglés. La opción elegida conserva la placa blanca.
- *CTA, diseño.* Una píldora sólida y sobria de 56 a 68 px (52 px por debajo de 360 px), en amatista plano: sin velos de luz, anillos ni brillos. La única profundidad es una sombra de contacto mínima, que se abre apenas en hover y desaparece al pulsar. El icono descansa en un círculo blanco macizo, concéntrico con el extremo derecho, a 7 px por arriba, abajo y a la derecha; el icono es amatista y pasa a ciruela con el botón. La etiqueta usa Space Grotesk 500 con espaciado de −0,012 em. El foco se separa 4 px. Contraste: 7,4∶1 en la etiqueta blanca y en el icono sobre su círculo.
- *CTA, icono.* Es un icono propio y la única excepción a Lucide en el sitio, porque es la firma de la acción de contacto. Es un globo de conversación abierto por abajo a la izquierda, cuya cola es un nodo suelto; dentro, dos nodos unidos por una fibra («tú y nosotros, conectados»). Lleva trazo de 1,6 con remates redondos en una retícula de 24 y ocupa el 58 % del círculo blanco. Cada vez que el impulso recorre el borde, la conexión se rehace: late la cola, la fibra se recoge en el nodo izquierdo, que se carga, y vuelve a tenderse hasta disparar el derecho. La fibra nunca desaparece del todo. Con movimiento reducido el icono queda fijo.
- *CTA, gesto.* Un contorno SVG con `pathLength = 100` lleva un impulso (cabeza blanca y estela tenue) por el perímetro a velocidad constante: una vez al terminar la entrada del icono, a los 1,68 s, y cada vez que entra el puntero o el foco de teclado. Mientras está señalado, un anillo tenue marca el borde. Al pulsar, una onda se abre desde el punto tocado (desde el centro con teclado) y el recuadro del icono se dispara.
- *Menú móvil.* Los mismos nodos sobre una fibra vertical; el seleccionado se rellena en amatista.
- *Movimiento reducido.* Sin entrada, impulsos, disparos, barridos de texto ni ondas de escala; la ruta, los nodos, la tinta y la placa cambian sin desplazamiento ni retraso y la pulsación es un destello de opacidad.

La ilustración de la portada (`components/home/brain/`) parte de los 8.625 centros del cerebro original, conservados en `0744a09^`, y los trata como una escultura punteada en tinta morada que levita sobre su sombra.

- **Relieve.** De la nube se calculan una normal y una exposición (cresta o surco) por punto. Una luz fija arriba a la izquierda, del lado del texto, modela la forma con tinta: más oscura y densa en la sombra y los surcos, más clara en las crestas iluminadas. Un polvo fino rellena la lámina entre los centros y la cara oculta queda como un eco tenue.
- **Actividad.** Los propios puntos transmiten el impulso. La distancia entre vecinos, la orientación de la superficie y la profundidad de los surcos determinan qué zonas se activan primero. El violeta se intensifica en los puntos de primer plano, algunos se elevan levemente y el polvo circundante conserva el color un instante más. Bajo el cursor, el acento se atenúa para que la ampliación de la lente preserve el relieve.
- **Ritmo.** Tras el fotograma inicial, cada impulso elige al azar su origen en una zona visible, su alcance y el intervalo hasta el siguiente impulso. Se evitan los dos focos recientes y se deja que cada estela se apague antes de reutilizar su canal. El ritmo medio se mantiene cerca de doce impulsos por cada veinte segundos.
- **Puntero.** Un resorte amortiguado inclina la pieza. La zona bajo el cursor se abomba apenas, como una lente. Cada clic inicia un impulso en los puntos más cercanos al cursor y se propaga por los pliegues.
- **Acabado.** Se conservan las posiciones de las 78.345 partículas. El lienzo se dibuja a doble resolución y el borde de cada disco se suaviza en el shader. Los nodos tienen un reflejo blanco hacia la luz y un halo translúcido que se contrae en la cara oculta. Un acento violeta interior acompaña el giro entre impulsos. La sombra combina un centro más definido y una penumbra amplia en un solo plano.
- **Imagen estática.** Un fotograma transparente de la misma escena (`public/media/hero/brain-poster.webp`, 1280 × 1280 px) es la imagen inicial y la versión para pantallas táctiles, movimiento reducido o sin WebGL. Se sirve el WebP directamente para evitar una segunda compresión. La escena arranca en ese mismo instante. Si cambian la pose, el impulso inicial o los shaders hay que volver a capturarlo.

El fondo de trabajo de esas variantes es **Luz de marca** (`app/fondo/fondo.module.css`, `.luz`): un ciclorama blanco iluminado como un estudio. Sigue siendo un fondo blanco; el lavanda aparece solo donde la luz no llega.

- **Dirección.** La luz entra desde arriba a la izquierda, la misma que modela el cerebro. El lado del texto queda en blanco y la penumbra, teñida con `plum-200`, ocupa el lado de la pieza y se espesa hacia la esquina inferior derecha, con un acento de `plum-300`. `plum-700` no aparece en el fondo.
- **Haces.** Tres planos de luz blanca se abren en diagonal. Sus perfiles son anchos y de pico bajo, casi gaussianos: la luz aclara la penumbra sin dibujar rayas, y ningún tramo cambia más de un 12 % de opacidad cada 40 u. La luz se difumina detrás de las partículas para que se lean los pliegues. Un reflejo horizontal acompaña la sombra bajo la pieza.
- **Anclaje.** La referencia son 520 unidades por ancho de pieza hasta el límite de 35 rem. En columna, el lavanda aparece gradualmente entre el botón y el cerebro. En pantallas estrechas, el reflejo sube para acompañar el cambio de tamaño de la ilustración.
- **Movimiento.** La luz del texto permanece fija. Los dos haces detrás del cerebro ya están en movimiento al cargar la página y tardan 22 y 18 s en recorrer cada tramo, con un recorrido de 8 y 10 u. Se frenan suavemente antes de cambiar de sentido, cada uno en un momento distinto. El recorrido se ajusta al tamaño de la pieza. La intensidad del acento varía en 26 s. Con movimiento reducido la escena es fija.
- **Grano.** Una baldosa de ruido al 3,2 % suaviza las bandas de los degradados.
- **Contraste.** En capturas estáticas de Chrome (2026-12-19), en español e inglés y a ocho tamaños entre 320 y 2560 px (incluido 844 × 390), midiendo el peor píxel de fondo bajo la caja de cada texto, el mínimo fue de 12,07∶1 en el titular, 9,51∶1 en la segunda frase, 6,78∶1 en el párrafo, 6,07∶1 en la etiqueta del botón, 5,63∶1 en las opciones de navegación sin seleccionar y 9,06∶1 en la seleccionada.

La alternativa **Nodos** (`.nodos`) usa una retícula que se curva alrededor del cerebro y recupera su forma regular al alejarse. Un tinte lavanda muy suave da profundidad al lado derecho.

- **Claro.** La trama queda en segundo plano: tinta al 38 %, un claro algo más ancho que la silueta y su sombra, y un tinte lavanda más suave. Los puntos se desvanecen hacia el exterior. Uno de cada 41 es apenas mayor para dar ritmo a las hileras sin competir con el cerebro. El servidor genera ambos tamaños en dos trazados SVG en `app/fondo/NodeField.tsx`.
- **Texto limpio.** La trama se desvanece antes de la columna de texto y de la cabecera. En columna empieza bajo el botón. Con el mismo método que en Luz de marca, el contraste mínimo medido fue de 13,66∶1 en el titular, 10,31∶1 en la segunda frase, 7,18∶1 en el párrafo, 6,07∶1 en la etiqueta del botón y 5,63∶1 en las opciones de navegación sin seleccionar.
- **Onda.** Cada 11 s una onda de color orquídea, con un pico del 52 %, atraviesa la máscara de puntos fijos de dentro hacia fuera. Con movimiento reducido se mantiene solo la trama estática.
- **Anclaje.** La referencia son 520 unidades por ancho de pieza. En la composición apilada la retícula se centra en la celda del cerebro para respetar el espacio libre que queda por encima y por debajo.

### Contraste verificado

Todos los pares se calcularon con la fórmula de WCAG 2.2. Mínimos: 4.5:1 en texto, 3:1 en texto grande, bordes de campos e indicadores de foco.

| Par | Claro | Oscuro |
|---|---|---|
| `foreground` sobre `background` / `muted` / `card` | 17.0 / 15.5 / 17.0 | 16.3 / 13.1 / 13.1 |
| `muted-foreground` sobre `background` / `muted` | 7.2 / 6.6 | 9.5 / 7.6 |
| `subtle-foreground` sobre `background` / `muted` | 5.1 / 4.7 | 6.3 / 5.1 |
| `accent` como texto sobre `background` / `muted` | 7.4 / 6.8 | 6.7 / 5.4 |
| `primary-foreground` sobre `primary` / `primary-hover` | 17.0 / 13.7 | 16.3 / 14.1 |
| `accent-foreground` sobre `accent` / `accent-hover` | 7.4 / 11.6 | 6.7 / 9.7 |
| `secondary-foreground` sobre `secondary` / `secondary-hover` (botón `secondary`) | 7.4 / 11.6 | 5.2 / 7.4 |
| `secondary` (relleno) sobre `background` | 7.4 | 3.3 |
| `secondary-soft-foreground` sobre `secondary-soft` / `secondary-soft-hover` (botón `soft`) | 10.2 / 9.0 | 8.6 / 7.6 |
| Deshabilitado: `subtle-foreground` sobre `muted` | 4.7 | 5.1 |
| Destructivo en hover: `error` sobre `error` al 8% | 5.8 | 5.7 |
| `input` (borde) sobre `background` | 3.1 | 3.3 |
| `ring` sobre `background` | 7.4 | 9.7 |
| Estados: texto sobre el fondo de página / sobre su fondo suave | éxito 5.0 / 4.7 · alerta 6.1 / 5.7 · error 6.5 / 6.1 | éxito 8.9 / 8.3 · alerta 9.6 / 9.0 · error 6.5 / 6.1 |
| Cuerpo de alerta (tinta al 80%) sobre cualquier fondo de estado | 8.5–8.6 | 10.0–10.3 |
| Texto sobre `selection` | 9.7 | 11.6 |

### Named Rules

**La regla de la tinta.** Fuera de la cabecera y el hero de portada, usar tinta para titulares, texto, botón principal (`default`), iconos, bordes y tramos oscuros.

**La regla del secundario.** La acción de contacto usa `secondary` y es la única acción sólida de su vista. En vistas sin esa acción, `default` es el botón principal y se admite como máximo un secundario sólido por grupo de acciones.

**La regla de la paleta cerrada.** La paleta por defecto de Tailwind está desactivada (`--color-*: initial`): `bg-gray-500` o `text-purple-600` no existen. Los componentes usan roles (`bg-primary`, `text-muted-foreground`) y nunca hex ni valores arbitrarios de color. Las primitivas (`ink-*`, `plum-*`) solo aparecen en `app/globals.css` y en casos sin rol equivalente.

## Typography

**Fuente base de texto y titulares:** Space Grotesk (Google Fonts, licencia OFL; variable 300–700, con `latin-ext`; respaldo ui-sans-serif, system-ui). Grotesca geométrica, ancha y de x alta, con un punto técnico que encaja con un estudio de software sin caer en el disfraz. Hace todo el trabajo: titulares (display, headline, title), texto corrido, botones, etiquetas y navegación. El peso base de titulares es 500. El hero admite ajustes del peso variable.

**Fuente de datos:** Space Mono (Google Fonts, OFL; 400). Solo para datos, medidas y código: cifras, dimensiones, valores de tokens y fragmentos de código, siempre con `tabular-nums` (lo pone la utilidad `text-data`). También es la familia de `code`, `kbd` y `pre`. No es un adorno: nunca en etiquetas, antetítulos ni titulares, y no se inventan cifras para usarla.

Decisión del equipo (2026-12-17): Space Grotesk y Space Mono sustituyen a la pareja tipográfica anterior.

Las dos se cargan con `next/font/google` en `app/layout.tsx`, que las autoaloja en el build (ninguna petición a Google en producción), y llegan como `--font-space-grotesk` y `--font-space-mono`, expuestas en Tailwind como `font-sans` y `font-display` (Space Grotesk) y `font-mono` (Space Mono). Space Mono no se precarga: casi ninguna página la usa. Mientras llegan, `next/font` pinta un respaldo automático con las métricas ajustadas a cada fuente (`Space Grotesk Fallback`, `Space Mono Fallback`), para que el texto no salte; no se escriben respaldos a mano.

### Hierarchy

Cada rol es una utilidad (`text-display`, `text-body`…) que fija tamaño, interlineado, tracking y peso a la vez. Los roles display, headline y title van con `font-display`; los `h1`–`h3` ya la heredan. `text-data` añade además la familia (Space Mono) y las cifras tabulares.

| Rol | Utilidad | Fuente y peso | Tamaño 375px → 1440px | Interlineado | Tracking | Uso |
|---|---|---|---|---|---|---|
| **Display** | `text-display` | Space Grotesk 500 | 40 → 60px (máximo base 64px) | 1.02 | −0.04em | Base del `h1` único de página. Ajustar el hero al ancho disponible y al idioma |
| **Headline** | `text-headline` | Space Grotesk 500 | 30 → 52px | 1.08 | −0.03em | Título de sección (`h2`) |
| **Title** | `text-title` | Space Grotesk 500 | 21 → 28px | 1.22 | −0.02em | Títulos de bloque y tarjeta (`h3`) |
| **Lead** | `text-lead` | Space Grotesk 400 | 18 → 21px | 1.5 | −0.01em | Párrafo de entrada bajo un titular |
| **Body** | `text-body` | Space Grotesk 400 | 16px | 1.6 | −0.005em | Texto corrido (por defecto en `body`) |
| **Body sm** | `text-body-sm` | Space Grotesk 400 | 14px | 1.55 | 0 | Texto secundario denso, notas de tarjeta |
| **Label** | `text-label` | Space Grotesk 500 | 15px | 1.25 | 0 | Botones, navegación, etiquetas de campo |
| **Caption** | `text-caption` | Space Grotesk 400 | 13px | 1.45 | 0.005em | Metadatos, pies, letra pequeña (en `muted-foreground`) |
| **Data** | `text-data` | Space Mono 400 | 14px | 1.5 | 0 | Cifras, medidas, valores de tokens y código, con `tabular-nums` |

Pesos generales de Space Grotesk de 400 y 500, más 600 para `AlertTitle`. El titular de portada admite pesos intermedios. Space Mono usa 400. Titulares en estilo de frase.

### Named Rules

**La regla de la medida.** El texto corrido no pasa de `max-w-text` (42rem, unos 70 caracteres). Los titulares llevan `text-wrap: balance` y los párrafos `text-wrap: pretty`, ya aplicados en la base.

**La regla de los dos idiomas.** Probar cada titular en inglés y español. Los cortes y el número de líneas pueden diferir para que la lectura sea natural en ambos idiomas.

**La regla sin antetítulos.** No hay etiquetas pequeñas en mayúsculas encima de los titulares, ni números de sección decorativos (01 / 02 / 03). La jerarquía la hacen el tamaño y el espacio.

## Layout

Base de 4px (la de Tailwind: `p-4` = 16px). Pasos de uso común: 4, 8, 12, 16, 24, 32, 48, 64, 96 y 128px. Más espacio encima de un titular que debajo; grupos apretados por dentro y bien separados entre sí.

| Token | Utilidad | 375px | 1440px | Uso |
|---|---|---|---|---|
| `gutter` | `px-gutter` | 20px | 48px | Margen lateral de la página |
| `grid` | `gap-grid` | 16px | 29px (tope 32) | Separación entre columnas |
| `section-head` | `mb-section-head`, `gap-section-head` | 40px | 64px | De la cabecera de una sección a su contenido |
| `section` | `py-section` | 72px | 141px (tope 144) | Relleno vertical de cada sección |

**Contenedores.** `page-container`: hasta 76rem (1216px) de contenido más el `gutter` a cada lado; es el contenedor por defecto. `page-container-wide`: hasta 90rem (1440px), para imagen o piezas que piden aire. `max-w-text`: 42rem, para texto corrido.

**Rejilla.** `page-grid`: 4 columnas en móvil, 8 desde 768px (`md`) y 12 desde 1024px (`lg`), con `gap-grid` entre columnas. Puntos de corte: los de Tailwind (sm 640, md 768, lg 1024, xl 1280, 2xl 1536px).

**Portada.** La cabecera y el hero pueden usar contenedor, rejilla, altura, orden y puntos de corte propios. Evaluar también la orientación y el espacio vertical.

**Ritmo de sección.** Las demás secciones usan `py-section`. El fondo alterna entre `background` y `muted` para separar bloques sin líneas, y uno o dos tramos `.dark` por página dan peso a los momentos clave (por ejemplo, la llamada final a la acción).

Objetivo táctil mínimo: 44 × 44px en todo control interactivo.

## Elevation & Depth

Estas reglas de elevación se aplican a la interfaz. Las sombras de contacto, el modelado del relieve y las luces del entorno pertenecen a la escena 3D. Una superficie se separa por color (`background` → `muted` → `card`) o por un borde de 1px, no por sombra. Cada elemento declara su elevación una sola vez: borde o sombra, nunca ambos.

**Shadow Vocabulary**
- **overlay** (`shadow-overlay`: `0 1px 2px oklch(22.9% 0.014 304.7 / 0.06), 0 12px 32px -8px oklch(22.9% 0.014 304.7 / 0.18)`): solo para lo que flota sobre la página, como menús, popovers y diálogos. Las tarjetas no llevan sombra.

**Movimiento general** (tokens de apoyo): curva de salida `ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)` y `ease-in-out` = `cubic-bezier(0.77, 0, 0.175, 1)`. Duraciones: 150ms para hover y pulsación, 200ms para piezas pequeñas (popover, tooltip), 300ms para paneles y 500ms como referencia para entradas generales. El hero puede coordinar duraciones y curvas por capa sin retrasar el acceso al contenido. Pulsación: `scale(0.97)`. Toda animación respeta `prefers-reduced-motion`.

## Shapes

Esquinas suavemente redondeadas, en eco de los nodos circulares del logo. Escala: `rounded-md` 6px (controles diminutos), `rounded-lg` 8px (botones y campos, el radio de la guía de marca), `rounded-xl` 12px (tarjetas y paneles), `rounded-2xl` 16px (imagen grande y paneles destacados) y `rounded-full` (etiquetas, avatares e indicadores). Bordes siempre de 1px y en un rol de borde.

**La regla del borde completo.** Nunca una barra de color en un solo lado de una caja (borde lateral, sombra interior o pseudoelemento). Para destacar, borde completo, tinte de fondo o un icono.

## Components

### Buttons

La tabla describe la familia compartida. La acción de la portada mantiene `Button` y su semántica, con ajustes locales de altura, radio, relleno, icono y respuesta.

Los botones de `components/ui/button.tsx` parten de un radio de 8px, un borde de 1px (transparente cuando no se ve) y Space Grotesk 500. Todas las variantes del mismo tamaño comparten dimensiones.

**Tamaños**

| Tamaño | Alto | Relleno horizontal | Del lado del icono | Texto | Icono | Separación | Radio |
|---|---|---|---|---|---|---|---|
| `xs` | 28px | 10px | 8px | `text-caption` 13px | 14px | 4px | 6px |
| `sm` | 36px | 14px | 10px | `text-body-sm` 14px | 14px | 6px | 8px |
| `default` | 44px | 18px | 14px | `text-label` 15px | 16px | 8px | 8px |
| `lg` | 52px | 22px | 18px | `text-body` 16px | 18px | 10px | 8px |
| `icon-sm` · `icon` · `icon-lg` | 36 · 44 · 52px, cuadrados | — | — | — | 16 · 16 · 18px | — | 8px |

El relleno horizontal es ~0.4 × el alto. Del lado de un icono se recortan 4px (marca el icono con `data-icon="inline-start"` o `"inline-end"`) para compensar el hueco óptico. `xs` e `icon-xs` (28px) quedan por debajo del objetivo táctil: solo en zonas densas de escritorio.

**Variantes**

| Variante | Reposo | Hover | Uso |
|---|---|---|---|
| `default` (primario) | `primary`, texto `primary-foreground` | `primary-hover` | La acción principal de las vistas sin acción de conversión. Una por vista; ninguna en la vista que tiene la acción de conversión |
| `secondary` | `secondary` (morado de marca), texto `secondary-foreground` | `secondary-hover` | La acción de contacto, sola como acción sólida de su vista. En las vistas sin ella, la segunda acción junto al primario, como mucho una por grupo de acciones |
| `soft` | `secondary-soft`, texto `secondary-soft-foreground`, borde `secondary-border` | `secondary-soft-hover`, borde `secondary-border-hover` | Acciones secundarias repetidas o de menos peso (en tarjetas, listas, filtros) |
| `outline` | Transparente, borde `border-strong` | Tinta al 6% (`bg-foreground/6`) | Acciones terciarias y barras de herramientas |
| `ghost` | Transparente | Tinta al 6% | Cancelar; acciones dentro de otros componentes |
| `destructive` | Transparente, texto `error`, borde `error-border` | `error` al 8% | Acciones irreversibles, siempre con confirmación |
| `link` | Texto `foreground` con subrayado `accent` de 1px, sin alto ni relleno | Texto `accent` | Acciones que se leen como enlace |

La acción de conversión es la única acción sólida de su vista y usa el morado de marca. En las vistas sin esa acción manda la tinta: `default` es la acción principal y el morado la acompaña como secundario, sin competir con ella. `soft` es la versión de menos peso del secundario. Los hovers con tinta al 6% funcionan sobre cualquier superficie (`background`, `muted`, `card` y tramos oscuros).

**Estados**

- **Foco (teclado):** contorno sólido de 2px en `ring` con 2px de separación. No se quita sin un sustituto igual de visible.
- **Pulsado:** `scale(0.97)` en 150ms con `ease-out`, solo sin `prefers-reduced-motion`. El enlace no escala.
- **Deshabilitado:** sin opacidad, con tonos propios. Las variantes rellenas pasan a fondo `muted` y texto `subtle-foreground`; contorno y destructivo, a borde `border` y texto `subtle-foreground`; fantasma y enlace, a texto `subtle-foreground`. Sin eventos de puntero. Igual con `disabled` que con `aria-disabled` (enlaces con `asChild`).
- **Cargando** (`loading`): conserva el ancho y el color de la variante, oculta la etiqueta, centra un `LoaderCircle` girando, deshabilita el botón y marca `aria-busy`. No aplica con `asChild`.
- **Inválido** (`aria-invalid`): borde `error` y halo `error` al 20%.
- **Micro-interacción:** un icono final (`data-icon="inline-end"`) puede avanzar 2px en hover cuando se permite el movimiento. Con movimiento reducido se mantiene fijo. Color, borde y escala transicionan en 150ms. El hover solo existe con puntero fino (`@media (hover: hover)`, el comportamiento de `hover:` en Tailwind v4).

### Inputs

Implementados en `components/ui/input.tsx`. 44px de alto, 8px de radio, fondo `background`, borde `input` (3:1), texto `text-body` (16px, que además evita el zoom de iOS) y placeholder en `subtle-foreground`. Foco: borde `ring` más halo `ring` al 50%. Error (`aria-invalid`): borde `error`. Deshabilitado: 50% de opacidad.

### Cards

Fondo `card`, borde `border`, `rounded-xl` y relleno de 24px (`p-6`). Sin sombra. Nunca una tarjeta dentro de otra.

### Links

En texto corrido, el enlace mantiene el color del texto con subrayado de 1px en `accent` y separación de 0.2em; en hover, el texto pasa a `accent`.

### Alerts

Implementadas en `components/ui/alert.tsx`: `Alert` (`variant`: `info` por defecto, `success`, `warning` o `error`), `AlertTitle`, `AlertDescription` y `AlertActions`.

**Anatomía.** Rejilla con un icono de 20px y el texto, separados 12px; relleno de 16px, `rounded-xl` y borde de 1px. Título en `text-label` con peso 600, `foreground` e interlineado de 20px, centrado con el icono. Cuerpo en `text-body-sm` con la tinta al 80% (`text-foreground/80`), 4px bajo el título: así toma el matiz del fondo y no queda un gris ajeno. Acciones con botones `sm`, 12px bajo el cuerpo.

| Variante | Icono (lucide) | Fondo | Borde | Icono en |
|---|---|---|---|---|
| `success` | `CircleCheck` | `success-soft` | `success-border` | `success` |
| `warning` | `TriangleAlert` | `warning-soft` | `warning-border` | `warning` |
| `error` | `OctagonAlert` | `error-soft` | `error-border` | `error` |
| `info` | `Info` | `info-soft` (neutro) | `info-border` (neutro) | `info` (morado) |

**Reglas.**
- El color pleno solo va en el icono; título y cuerpo van en tinta. Cada estado tiene una forma de icono distinta (círculo con check, triángulo, octógono, círculo con i), así que el estado no depende solo del color.
- `info` es neutra: el morado se queda en el icono y no se convierte en un estado más.
- Sin `role` por defecto. Usa `role="alert"` para un error que aparece tras una acción y `role="status"` para una confirmación; un aviso estático no lleva rol.
- `icon={null}` quita el icono; cualquier otro nodo lo sustituye.
- Nunca una barra de color en un lateral (ver La regla del borde completo).

### Focus, selection and browser surfaces

Foco global con `:focus-visible`: contorno de 2px en `ring` y 2px de separación. Selección de texto en `selection`. Cursor de texto y controles nativos (`caret-color`, `accent-color`) en `accent`. Barra de desplazamiento en `ink-300` (`ink-600` en oscuro).

### Pendientes

`components/ChatbotWidget.tsx` conserva colores del diseño anterior (hex de ciruela y degradado) y no está montado. Hay que pasarlo a roles antes de volver a usarlo. La cabecera (`components/home/SiteHeader.tsx`) muestra el logo y la navegación, con menú móvil por debajo de 48rem. No hay selector de idioma: lo decide el navegador. Las opciones de `NAV_SECTIONS` (`lib/site.ts`) son provisionales hasta que existan las secciones reales. El pie de página queda fuera de ese encargo.

## Do's and Don'ts

### Do:
- **Do** usar siempre roles semánticos (`bg-background`, `text-muted-foreground`, `bg-primary`, `border-border`) en componentes y páginas.
- **Do** usar las utilidades de rol tipográfico (`text-display`, `text-headline`, `text-title`, `text-lead`, `text-body`, `text-body-sm`, `text-label`, `text-caption`, `text-data`) en todo código nuevo.
- **Do** partir de `page-container`, `page-grid`, `py-section`, `px-gutter` y `gap-grid`, con las adaptaciones de portada documentadas.
- **Do** marcar los tramos oscuros con `className="dark"` y dejar que los roles se remapeen solos.
- **Do** poner la acción de contacto en `Button` `secondary` y dejarla como única acción sólida de su vista. En las vistas sin ella, mantener una sola acción principal (`default`, en tinta) por vista y usar el morado (`secondary` o `soft`) para las secundarias.
- **Do** usar `Button` y `Alert` de `components/ui` para acciones y avisos, en lugar de recrear sus estilos a mano.
- **Do** comprobar el contraste de cualquier par nuevo (4.5:1 en texto y 3:1 en bordes de campo y foco) antes de añadirlo.
- **Do** probar en inglés y español.
- **Do** cambiar a la vez `app/globals.css`, `lib/utils.ts` (la lista de tokens de tailwind-merge), este archivo y `.impeccable/design.json` cuando cambie un token.

### Don't:
- **Don't** escribir hex, `rgb()` ni colores arbitrarios (`bg-[#...]`) en componentes.
- **Don't** usar fondos morados de sección ni aplicar morado a titulares o párrafos.
- **Don't** aplicar degradados al texto ni usar degradados decorativos genéricos.
- **Don't** poner etiquetas o antetítulos encima de los titulares, ni números de sección decorativos.
- **Don't** usar glassmorphism, desenfoques decorativos ni sombras en tarjetas.
- **Don't** poner barras de color en un solo lado de una caja.
- **Don't** atenuar con opacidad un control deshabilitado.
- **Don't** poner la acción de conversión en tinta ni acompañarla de otra acción sólida (`default` u otro `secondary`) en la misma vista.
- **Don't** añadir fuentes o pesos sin una función definida en el sistema o en la dirección del hero.
- **Don't** usar los tamaños genéricos de Tailwind (`text-sm`, `text-xl`…) en código nuevo; existen solo por compatibilidad con `components/ui`.
- **Don't** usar Space Mono como adorno "técnico" (etiquetas, antetítulos, titulares, botones); solo para datos, medidas y código, y sin inventar cifras para usarla.
- **Don't** usar emoji ni caracteres Unicode como iconos; los iconos salen de `lucide-react`, con un solo grosor de trazo.
- **Don't** publicar cifras, testimonios ni clientes sin verificar (ver PRODUCT.md › Evidence on Hand).
