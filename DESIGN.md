---
name: Mindware Labs
description: Web bilingüe de un estudio de ingeniería de software que demuestra lo que sabe construir.
colors:
  white: "#FFFFFF"
  ink-900: "#1E1B22"
  ink-800: "#302C35"
  ink-700: "#443E4B"
  ink-600: "#5B5563"
  ink-300: "#C4C0CA"
  plum-700: "#522566"
  plum-500: "#7A3A8E"
  plum-450: "#9451AA"
  plum-400: "#AD74C3"
  plum-300: "#C190D5"
  plum-200: "#D9B8E6"
  plum-100: "#EADFF0"
  plum-50: "#F8EDFB"
  night-muted: "#DFC8E9"
  sheet-yellow: "#FFF1A8"
  sheet-red: "#FFD9D2"
  sheet-red-ink: "#8F1D0C"
typography:
  hero:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 540
    lineHeight: 1.025
    letterSpacing: "-0.048em"
  hero-rest:
    fontFamily: "Newsreader, Georgia, serif"
    fontWeight: 430
    lineHeight: 1.01
    letterSpacing: "-0.027em"
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.5rem + 4.4vw, 6rem)"
    fontWeight: 540
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 1.4rem + 3vw, 4.25rem)"
    fontWeight: 540
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1rem + 0.35vw, 1.3125rem)"
    lineHeight: 1.54
    letterSpacing: "-0.009em"
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
    letterSpacing: "-0.005em"
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.25rem"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 0.55rem + 3vw, 3rem)"
  section: "clamp(6rem, 11vw, 10rem)"
components:
  button-primary:
    backgroundColor: "{colors.plum-500}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    height: "clamp(3.75rem, 58px, 4.25rem)"
  button-night:
    backgroundColor: "{colors.white}"
    textColor: "{colors.plum-700}"
    rounded: "{rounded.pill}"
    padding: "0 2rem"
    height: "3.75rem"
  field-night:
    textColor: "{colors.white}"
    padding: "0.75rem 0"
    height: "3.25rem"
---

# Design System: Mindware Labs

## Overview

**Creative North Star: "La idea que toma forma"**

La web demuestra en lugar de afirmar. Una misma materia de partículas empieza como un cerebro, se vuelve una conversación, toma forma de plano, se convierte en sistema y acaba en una cinta de hilos. Es la historia del servicio contada con un solo objeto.

Alrededor de ese hilo, cada sección habla con su propio medio: ejemplos que se manejan, pantallas de sistemas reales, tipografía sola o una lista tranquila. La variedad sale del contenido. Lo que une la página es la tinta, el ciruela y Geist.

**Regla de la prueba.** Si una sección puede enseñar cómo funciona algo, lo enseña. Ilustrar viene después.

**Key Characteristics:**
- Un objeto que se transforma, no decoración repetida.
- Seis ejemplos interactivos. En Integración, una maqueta isométrica en SVG se enciende al conectar los sistemas; en IA, el mensaje pasa en partículas por el cerebro del hero hasta la ficha.
- Pantallas reales, cada una con su fondo y encuadre.
- Bandas de color plano que cambian el ritmo entre secciones.
- Un solo morado de marca, en varios tonos.

## Colors

Un morado de marca con tonos de ciruela y neutros teñidos del mismo matiz.

### Primary
- **Amatista** (#7A3A8E): acción principal, foco y la banda de inteligencia artificial.
- **Morado** (#522566): bandas de servicios e inicio del proceso; estado señalado y nombres sobre claro.

### Secondary
- **Lavanda intensa** (#D9B8E6): bandas claras, fondos de pantallas y selección de texto.
- **Orquídea** (#AD74C3): fondo de un caso, líneas sobre morado y reflejos.
- **Niebla** (#F8EDFB): sección del estudio y superficies suaves.

### Neutral
- **Tinta** (#1E1B22) y **grafito** (#302C35): texto. El grafito se usa en el hero.
- **Pizarra** (#5B5563): texto secundario sobre claro.
- **Lila claro** (#DFC8E9): texto secundario sobre morado.

Los tres colores `sheet-*` solo imitan celdas marcadas a mano en el ejemplo de la hoja de cálculo. Las pantallas de proyectos conservan los colores de cada sistema.

### Temas
Claro y oscuro son dos versiones de la misma marca. Cada rol de `app/globals.css` declara sus dos valores con `light-dark()`, y los componentes usan roles, no tonos sueltos.

- **Claro:** blanco, niebla y lavandas; el grano es tinta morada y la luz del hero es blanca.
- **Oscuro:** ciruela casi negro (#120E17) con superficies que suben de luz (#1B1523, #1F1829, #2A1936). El morado de texto se aclara (#CC9BE0), el grano se vuelve luz y los haces del hero pasan a violeta.
- **Las bandas conservan su orden:** noche, amatista, orquídea y lavanda siguen distinguiéndose entre sí en los dos temas.
- **Pantallas de proyectos:** siguen claras, como los sistemas reales, con un poco menos de brillo en oscuro.
- **Cambio:** el tema nuevo se abre en círculo desde el selector. Con movimiento reducido es inmediato.

**Regla de los dos temas.** Un color nuevo se define y se comprueba en ambos antes de darse por bueno.

## Typography

**Display y texto:** Geist. **Acento:** Newsreader Italic. Ambas se alojan en `app/fonts`.

**Character:** titulares grandes, de peso medio y muy juntos, con texto corto debajo.

### Hierarchy
- **Hero:** el único `h1`, en dos renglones, con la segunda frase al 55 % de su cuerpo.
- **Display:** titulares de sección. Todos con peso `--title-weight` y espaciado `--title-tracking`; el tamaño tiene tres pasos: apertura (Servicios), sección (`.display`) y compacto (`--section-title`, donde el contenido llena la ventana).
- **Headline:** nombre de cada servicio y etapa, con `.headline`, seguido de su frase con `.pitch`.
- **Lead:** presentación de una sección, hasta 42 caracteres por línea.
- **Body:** texto general. Los números de los ejemplos usan cifras tabulares.

**Regla del titular.** Todo titular de sección en la portada se parte en dos: Geist y, para cerrar, Newsreader Italic (`h2 em`). Los de cada servicio y etapa van solo en Geist.

**Regla de la frase.** Newsreader Italic se reserva a la segunda frase de los titulares, a la que abre cada respuesta y a las que abren un artículo.

## Layout

Las secciones usan `.page-root` y `.page-frame`: un marco de unos 1216 px a 1440 de ancho, con márgenes fluidos. El hero ocupa la primera pantalla.

- **Desde 56 rem y en horizontal:** proceso en dos columnas y formulario junto al titular.
- **En vertical o más estrecho:** una columna, pensada aparte.
- **Por debajo de 48 rem:** menú desplegable.

**Regla del paso.** Ningún fondo termina en una línea recta: cambia la luz de toda la ventana, sube una tarjeta redondeada o se funde en el margen.

**Regla del medio propio.** Dos secciones seguidas no usan el mismo recurso visual ni el mismo fondo.

### Recorrido de la portada
- **Inmersión:** el hero queda fijo, el cerebro se abre y un portal morado lleva a Servicios. Es la escena principal; ninguna otra compite con ella.
- **Paneles:** cada servicio sube sobre el anterior con un color propio, y su ejemplo se incorpora al llegar. Luego reposa, y se apaga entero antes de que lo cubra el siguiente: ninguna palabra queda partida.
- **Muro:** los proyectos giran en una pared curva que queda fija; cada tramo de desplazamiento trae uno.
- **Cinta:** hilos de partículas de lado a lado bajo la presentación del estudio.
- **Cierre:** Contacto y el pie comparten luz de estudio, y el nombre firma la página tallado a todo el ancho.

## Elevation & Depth

La página es plana. La profundidad la dan las bandas de color, la nube de partículas y la luz del hero. La sombra se reserva para lo que se puede mover o pulsar: el botón principal, los menús y el tirador de la hoja de cálculo.

## Shapes

Radios de 0,75 a 1,25 rem en superficies y píldora en botones. Los marcos de dispositivo llevan un borde grueso de tinta. Las listas se separan con líneas finas, sin caja.

## Components

### Buttons
- **Principal:** amatista con reflejo diagonal y un globo que se conecta al señalarlo. Se eleva 2 px sin mover el área pulsable.
- **Sobre morado:** blanco con texto morado.
- **De los ejemplos:** planos, según el sistema que imitan.

**Regla de la acción.** El botón con relieve y globo se reserva para iniciar una conversación.

### Inputs / Fields
Una línea inferior con etiqueta siempre visible y un icono que pasa a marca al completar el dato. Al enfocar, un impulso recorre la línea y deja un nodo. El error la vuelve discontinua y añade texto en un sitio ya reservado. Empresa solo se pide a una empresa.

### Navigation
Cabecera fija que se retira al bajar y vuelve al subir con el mismo fondo que la sección que tiene debajo. Un punto señala la sección actual. Contacto es un botón lleno, porque es la acción que se busca. A la derecha, un enlace lleva a la misma página en el otro idioma y un botón abre las tres opciones de tema: claro, oscuro y sistema.

### Materia de partículas
El cerebro del hero tiene su propia escena, con relieve, impulsos y respuesta al puntero. Al empezar la inmersión lo releva una nube que toma siete formas: cerebro, conversación suelta, conversación reunida, plano, bloques, sistema y cinta. La conversación son dos globos: uno pregunta y el otro responde con una lista de puntos acordados. El grano va en trama regular y opaca, mayor donde hay luz; sobre fondo claro es tinta y se invierte. Aparece en la inmersión, el proceso y el estudio. En el resto descansa para dejar hablar a los demás medios.

### Preguntas
A dos columnas, una pregunta abierta siempre. Una fibra une la pregunta con su respuesta y, debajo, un relieve de puntos sostiene una figura distinta para cada una. En una columna es un acordeón y pueden quedar varias abiertas.

### Escultura de contacto
Un sobre suspendido entre dos haces de hilos. Reacciona al avance del formulario, al envío y al fallo.

### Nombre del pie
Las letras del logo como un surco que una lámpara ilumina. La luz sigue al puntero y vuelve a su sitio.

### Paso entre secciones
Los enlaces a otra sección no recorren la página: la vista se disuelve y aparece el destino, en unos 600 ms. Con movimiento reducido es inmediato.

### Etapas del proceso
Cada etapa tiene su fondo: morado, blanco, amatista y lavanda. A lo ancho, la ventana entera pasa de uno a otro mientras la figura se transforma y cambia de lado; en columna, cada etapa sube como una tarjeta redondeada. La pantalla dibujada en Diseño es la que queda funcionando en Entrega.

### Muro de proyectos
Una captura al frente y pantallas en reposo a los lados. Debajo, nombre, tipo y acciones; una fibra con un nodo por proyecto marca la posición. Responde a desplazamiento, arrastre, teclado y puntos. La captura viaja hasta la portada del artículo al abrirlo.

## Do's and Don'ts

### Do:
- **Do** usar las variables de `app/globals.css`. La paleta de Tailwind está desactivada a propósito.
- **Do** marcar las bandas oscuras con `data-night`: la cabecera y las partículas cambian de tinta con ellas.
- **Do** dar a cada control 44 px de lado y un foco visible.
- **Do** mantener el contraste AA sobre el fondo real, también en los estados.
- **Do** diseñar aparte la versión vertical. En móvil el cerebro va entre el titular y el párrafo, y las pantallas se amplían.
- **Do** dejar el logo como está: morado sobre claro, blanco sobre oscuro (`--logo-filter`).

### Don't:
- **Don't** poner etiquetas pequeñas encima de los titulares. El titular ya nombra la sección.
- **Don't** usar texto con degradado, barras de color laterales o resplandores.
- **Don't** repetir una rejilla de tarjetas iguales.
- **Don't** rellenar huecos con círculos, partículas o imágenes generadas sin función.
- **Don't** mostrar cifras, logos o testimonios sin confirmar.
