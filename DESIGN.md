---
name: Mindware Labs
description: Propuesta bilingüe de portada para el estudio de ingeniería de software Mindware Labs.
colors:
  background: "#FFFFFF"
  foreground: "#302C35"
  hero-title-rest: "#443E4B"
  muted-foreground: "#5B5563"
  secondary: "#7A3A8E"
  secondary-hover: "#522566"
  secondary-foreground: "#FFFFFF"
  secondary-soft: "#F8EDFB"
  secondary-border: "#EADFF0"
  secondary-border-hover: "#D9B8E6"
  ring: "#7A3A8E"
typography:
  hero:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 540
    lineHeight: 1.025
    letterSpacing: "-0.048em"
  hero-rest:
    fontFamily: "Newsreader, Georgia, serif"
    fontStyle: "italic"
    fontWeight: 430
    lineHeight: 1.01
    letterSpacing: "-0.027em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 415
    lineHeight: 1.54
    letterSpacing: "-0.009em"
spacing:
  gutter: "clamp(1.25rem, 0.55rem + 3vw, 3rem)"
---

# Mindware Labs · Propuesta de portada

La portada presenta el estudio de ingeniería de software a responsables de negocio y tecnología en Latinoamérica y Estados Unidos. El mensaje principal explica qué hace el equipo. La segunda frase expresa el alcance de principio a fin. El párrafo concreta las capacidades y el botón propone iniciar una conversación.

**Alcance de la entrega.** La portada vive en `/` y cada proyecto tiene un artículo en `/proyectos/[slug]`. La cabecera, el hero, el cerebro, los proyectos, las preguntas frecuentes, el contacto y el pie de página funcionan en español e inglés. El menú lleva a Inicio, Proyectos, Preguntas frecuentes y Contacto. El botón «Hablemos de tu proyecto» lleva al formulario de contacto, que simula el envío. Antes de publicar como sitio comercial hay que conectar el formulario y confirmar el dominio definitivo.

**Proyectos.** El muro muestra cinco trabajos en producción: tres sitios públicos (Center Quest, Fundación Manos que Ayudan y FDI), que enlazan a su dirección, y dos sistemas internos. Los sistemas se presentan por su función. No se nombra a la empresa en textos, capturas, nombres de archivo ni documentación. Se ve su interfaz real con datos ficticios, y el texto del proyecto lo indica.

## Ejecución y revisión

El proyecto usa Next.js 16.5.3 con App Router, React 19, TypeScript estricto, Tailwind CSS 4, CSS Modules y WebGL 2 sin biblioteca. De Three.js solo se usan Earcut, que recorta las caras de las figuras, y las matrices de los guiones. El mínimo de Next.js es Node.js 20.9. Para reproducir la validación se usaron Node.js 24.19 y npm 11.17.

| Paso | Comando | Resultado |
|---|---|---|
| Instalar desde el archivo de bloqueo | `npm ci` | Dependencias locales |
| Revisar cambios | `npm run dev` | [Vista local](http://localhost:3000) |
| Comprobar el código | `npm run lint` | ESLint |
| Compilar para entrega | `npm run build` | Compilación optimizada y chequeo de tipos |
| Servir el resultado | `npm start` | Servidor de producción en el puerto 3000 |
| Probar con el servidor activo | `npm test` | La suite incluye quince pruebas del contacto, siete del pie de página y siete de sus redes, dieciocho del paso entre secciones, trece de rendimiento y trece del trabajo que hace la página, además de la portada, el cerebro, las preguntas y los proyectos. Requiere Node.js 22.18 o posterior |

Para la revisión final, detener el servidor de desarrollo antes de iniciar producción en el mismo puerto. Ejecutar las pruebas en otra terminal. Si se usa otro puerto, definir `HERO_URL` con la URL local. No hacen falta claves de API ni un archivo de entorno para ver la propuesta.

Algunas extensiones del navegador marcan el HTML antes de que React lo revise, y Next lo muestra como un error de hidratación. `instrumentation-client.ts` retira esas marcas (`bis_*`, `__processed_*` y su script) solo en desarrollo. Como también escriben en `<body>`, el layout le añade `suppressHydrationWarning`, que solo calla los atributos de esa etiqueta. Una diferencia real entre servidor y cliente en el resto de la página sigue avisando.

- [Español](http://localhost:3000/?lang=es) y [English](http://localhost:3000/?lang=en) son variantes de la misma portada. El parámetro válido tiene prioridad solo en esa petición. Si falta o es inválido, se usa la preferencia compatible del navegador según `Accept-Language`. El idioma de reserva es inglés.
- El servidor entrega el idioma, el titular, la descripción y el marcado estructurado desde el HTML inicial. La cabecera interna de idioma se limpia en `proxy.ts`. Al colocar un CDN delante, conservar la distinción entre idiomas y evitar una única respuesta HTML compartida para todas las visitas. El HTML también cambia según se llegue de fuera o desde otra página del sitio (`Sec-Fetch-Site` y `Sec-Purpose`).
- La URL canónica, el correo y las redes de la organización están en `lib/site.ts`. Los metadatos comunes salen de `lib/metadata.ts` y el marcado estructurado, de `lib/structured-data.ts`. El manifiesto, favicon, imagen para redes, robots y mapa del sitio son recursos de metadatos. El mapa enumera la raíz y los cinco artículos. Las rutas auxiliares como `/design-system`, `/dev` y `/fondo` devuelven 404.
- La configuración conserva la indexación del dominio de la marca. Para una revisión privada, usar un entorno de acceso restringido. El paquete no contiene credenciales, directorios de herramientas locales ni artefactos de compilación.

### Iconos y enlaces compartidos

En la pestaña se usa el símbolo blanco del cerebro sobre morado. Se toma del logo oficial `public/images/logos/white_logo_transparent_background.png` y se omite el nombre para que los circuitos sigan siendo reconocibles a 16 px. El logo horizontal completo se conserva en la cabecera y en la imagen de Open Graph y X.

| Recurso | Uso |
|---|---|
| `app/favicon.ico` | Pestañas y favoritos en 16, 32, 48, 64, 128 y 256 px |
| `app/icon.png` | Icono del navegador en 64 × 64 px |
| `app/apple-icon.png` | Acceso directo de Apple en 180 × 180 px |
| `public/images/icons/mindware-192.png` y `mindware-512.png` | Iconos de instalación declarados en el manifiesto |
| `public/images/icons/mindware-maskable.png` | Icono de 512 px con margen para recortes del sistema |
| `public/media/hero/mindware-labs-social.jpg` | Tarjeta de 1200 × 630 px para WhatsApp, Open Graph y X |

La tarjeta usa el póster del cerebro sobre la luz blanca y lavanda del hero. Dos ondas de partículas se abren hacia los bordes. El cerebro y el logo original quedan dentro del cuadrado central de 630 × 630 px para conservar la marca en miniaturas. El título, la descripción y el texto alternativo se traducen en `lib/translations.ts`. La misma imagen sirve para ambos idiomas.

`lib/metadata.ts` enlaza directamente al JPEG. La portada no lo descarga para mostrar el hero. La tarjeta y las imágenes de los artículos parten de `SOCIAL_URL`, en `lib/site.ts`: el dominio de la marca en producción y `VERCEL_URL` en las vistas previas de Vercel, si está disponible. Cada página declara su idioma y el otro en el que existe. Para comprobar una vista previa pública, verificar que tanto el HTML como la URL de `og:image` estén disponibles sin iniciar sesión.

## Dirección visual

El fondo blanco deja espacio para el texto y se tiñe de lavanda alrededor del cerebro. El centro de atención se reparte entre las dos líneas de Geist y la escultura de partículas. El logo funciona como firma de marca. La única superficie sólida de color en reposo es el botón principal, que se repite en el envío del formulario.

### Paleta aplicada

Los valores se declaran en [app/globals.css](app/globals.css). La clase `.home-hero` ajusta el grafito del texto sobre blanco. Los componentes usan roles semánticos para sus estados y los pasos de ciruela para la iluminación.

| Color | Hexadecimal | Uso |
|---|---|---|
| Blanco | `#FFFFFF` | Fondo, círculo del icono y texto del botón |
| Tinta | `#1E1B22` | Texto general, selección y fondo de la imagen social |
| Grafito | `#302C35` | Titular y controles de la cabecera |
| Grafito suave | `#443E4B` | Frase en cursiva y apertura de cada respuesta |
| Pizarra | `#5B5563` | Párrafo y opciones del menú en reposo |
| Morado | `#522566` | Sombras, botón al señalar, pregunta señalada y, mezclado con Grafito suave, la frase en cursiva de las preguntas y del contacto. Avisos del formulario |
| Amatista | `#7A3A8E` | Acción principal, trazo y tinta de las flechas y de los botones de proyectos, pregunta abierta y su unión con la respuesta, campo activo del formulario, foco de teclado e indicadores |
| Ciruela 450 | `#9451AA` | Centro luminoso del indicador, media luna de las flechas, onda de las pantallas en reposo, signo de cada pregunta y nodo de los campos completos y del menú |
| Orquídea | `#AD74C3` | Reflejos del botón, de las flechas y de los botones de proyectos. Nodos de la línea de proyectos, cruz de cada pregunta en una columna |
| Ciruela 300 | `#C190D5` | Reflejo exterior del fondo, canto de las pantallas en reposo, las flechas y los botones de proyectos y nombre del pie antes de tallarse |
| Ciruela 200 | `#D9B8E6` | Luz de estudio, selección de texto y fibras de la línea de proyectos y de las preguntas |
| Lavanda | `#EADFF0` | Bordes y halo detrás del cerebro |
| Niebla | `#F8EDFB` | Fondo de selección |

El texto conserva colores sólidos. La iluminación usa tres haces diagonales de 58°, 49° y 41°. El primero permanece fijo. Los otros dos se desplazan en ciclos alternos de 22 y 18 segundos. El reflejo de orquídea respira en 26 segundos. Los tres avanzan a la vez, ocho veces por segundo y menos de 0,4 px en cada paso: se ve continuo y la pantalla no se recompone en cada fotograma. Al cambiar una duración o un retraso, conservar ese compás de 125 ms. La luz aparece un fotograma después del logo, porque la primera vez la gráfica tarda en preparar sus degradados. Un grano al 3,2 % suaviza las bandas de los degradados. Los dos tintes de la luz, `--light-warm` y `--light-cool`, están en `app/globals.css` y los comparten el hero y los artículos. La zona de lectura conserva una base blanca. La luz se disuelve en el último cuarto del hero para dar paso a los proyectos sin un corte.

### Tipografía

| Elemento | Familia y peso | Tamaño a 1440 × 900 | Interlineado | Espaciado |
|---|---|---:|---:|---:|
| Titular | Geist 540 | 84,1 px | 1,025 | −0,048 em |
| Segunda frase | Newsreader Italic 430 | 46,7 px | 1,01 | −0,027 em |
| Párrafo | Geist 415 | 19,3 px | 1,54 | −0,009 em |
| Opciones de escritorio | Geist 515 | 15,4 px | 1,3 | −0,015 em |
| Botón principal | Geist 560 | 17 px | 1,6 | −0,014 em |

Las familias variables latinas de Fontsource se alojan en [app/fonts](app/fonts) junto a sus licencias SIL OFL. `scripts/fonts/split.py` reparte cada una en dos archivos sin tocar los dibujos: `-text`, con lo que se escribe en español e inglés, y `-more`, con el resto de letras latinas, que solo se descarga si alguna aparece. Al usar un signo nuevo, añadirlo a `TEXT` en ese guion y volver a ejecutarlo. Cada familia se declara en su hoja, `geist.module.css` y `newsreader.module.css`, con una letra de reserva de las mismas medidas. Geist se registra en el layout. Newsreader Italic se aplica con `components/home/newsreader.ts` y se reserva a la segunda frase del hero y de los títulos de proyectos y preguntas, y a la que abre un artículo o una respuesta. Los dos archivos de entrada suman 69 508 bytes, frente a los 93 920 de los originales, que se conservan. `EarlyFont` los adelanta solo a quien llega de fuera: ver «Rendimiento y validación». Se reserva Space Mono como referencia para datos y código, sin descargarla en esta portada.

El titular es un solo `h1` con dos renglones explícitos y una continuación al 55,5 % del cuerpo principal, separada por 0,45 em de la cursiva. La «I» y la «S» tienen compensaciones ópticas propias. El párrafo se equilibra dentro de 42 ch. Los espacios de no separación mantienen unidos «tu empresa», «productos web y móviles» y «e IA» cuando hay espacio. En vertical se aligera el espaciado negativo del título a −0,045 em y el del párrafo a −0,006 em.

### Composición adaptable

- A 1440 × 900, la retícula ocupa unos 1216 px entre márgenes de 112 px. Se reparten 600 px para el mensaje, 96 px para la separación y 520 px para la ilustración. El ancho sigue al navegador y los espacios verticales respetan la dimensión más limitada.
- La cabecera comparte el fondo y reserva un mínimo de 72 px en escritorio. El logo mantiene su proporción y compensa el espacio transparente original. Usar el archivo morado sobre blanco sin modificar el dibujo.
- El escenario ocupa al menos `100svh` y crece con el contenido. En un teléfono vertical tiene su propia composición. La imagen queda debajo del texto en tabletas verticales, por debajo de 35 rem de ancho en horizontal y en ventanas con puntero fino de hasta 34 rem de alto. En móvil apaisado se conserva la distribución lateral compacta cuando hay al menos 35 rem de ancho.
- **El teléfono, por debajo de 35 rem en vertical.** Es una pantalla, no la columna de escritorio con el cerebro añadido: titular arriba, cerebro en medio y, abajo, el párrafo y el botón a 20 px del borde, al alcance del pulgar. El orden de lectura no cambia. La pieza ocupa la fila que sobra y mide lo que cabe en ella, hasta el 114 % del ancho. Se asoma por la derecha un 3 %, el lado que ocupa en escritorio, y empieza justo bajo la cursiva: no subirla, porque la pisa. El titular mide el 15,5 % de la columna o el 7,8 % del alto, el menor de los dos, y nunca menos de 36 px si caben. En pantallas muy bajas la pieza conserva 176 px y la página crece. La luz se calcula con las mismas medidas, en `light.module.css`: si cambian en `phone.module.css`, repetirlas allí.
- El botón aprovecha todo el ancho hasta 30 rem. En el diseño apilado, el espacio entre contenido e ilustración es de 36 px. Los márgenes laterales varían entre 20 y 48 px con la configuración base del navegador.

## Movimiento e interacción

La apertura usa pasos de 140 ms. El componente [Opening](components/home/Opening.tsx) coordina las animaciones de una sola ejecución con el primer dibujo del navegador. Una espera máxima de 1500 ms evita que se queden pausadas. Sin Paint Timing o sin JavaScript, la entrada sigue el reloj CSS.

| Tiempo | Suceso |
|---:|---|
| 0 ms | Aparecen logo y luz de estudio |
| 70, 140, 210 y 280 ms | En pantallas táctiles, los cuatro planos de partículas se acercan desde posiciones y ángulos distintos |
| 140 y 280 ms | Entran los dos renglones del titular |
| 420 ms | Aparece la frase en Newsreader Italic |
| 560 ms | Entra el párrafo. En pantallas táctiles comienza a revelarse el volumen del cerebro |
| 700 ms | Empieza la entrada del botón |
| 1680 ms | El reflejo recorre el botón hacia el icono |
| 1820 ms | Terminan la entrada del botón, la luz y, en pantallas táctiles, la formación del cerebro |

Las cuatro opciones de navegación acompañan los cuatro primeros pasos del texto. La subida usa la curva `cubic-bezier(0.24, 0.66, 0.22, 1)`. La animación inicial respeta el foco de teclado.

### Navegación y acción

- **El menú habla como el formulario.** Cada opción es su palabra y su línea, en Pizarra y sin fondo. Al señalarla, una fibra de un píxel sale de la primera letra en 460 ms, como en los enlaces del pie. La de la sección actual lleva la línea en amatista, a dos píxeles, y el nodo al final. Como la cabecera se queda arriba, siempre es Inicio. Al pulsar otra, la página se funde con ella: ver «Paso entre secciones». Pulsar Inicio sube lo poco que falte, sin fundido. No devolverle píldoras, celdas iguales ni una línea bajo toda la fila. La línea mide lo que la palabra, sin JavaScript. La sección actual se comunica con `aria-current`. Los nombres y destinos son los del pie y salen de `sections.ts`.
- **En un teléfono.** Por debajo de 48 rem la lista se abre con un control de 44 × 44 px: dos fibras y un nodo, que al abrir se cruzan. Las filas miden 56 px y cada una lleva su línea de lado a lado. Llegan una tras otra y el impulso recorre la actual. Escape devuelve el foco al botón. Elegir una sección, salir con el teclado, tocar fuera o cruzar el umbral de escritorio cierra el panel.
- El botón principal tiene una superficie de amatista, borde fino, reflejo diagonal y sombra. La altura normal va de 60 a 68 px con un margen interior de 8 px. En móvil compacto se reduce a 52 px y 6 px de margen. Al señalarlo, la superficie se eleva 2 px sin mover el área activa.
- El icono del globo reúne dos nodos y al activarse muestra un tercero. Una onda parte del punto pulsado o del centro al usar Enter o Espacio. El foco tiene 2 px de contorno y 4 px de separación. Es un enlace a `#contact`: al pulsarlo, la portada se funde con el formulario (ver «Paso entre secciones»). El botón de envío del formulario comparte su superficie.

### Paso entre secciones

Los enlaces del menú y del pie, la flecha y «Hablemos de tu proyecto» llevan a su sección sin mostrar el recorrido. La vista anterior se disuelve en la luz del estudio y la sección aparece ya en su sitio. Es el lenguaje de las transiciones de proyectos: salida breve, entrada con desaceleración y la misma profundidad. Desde el pie de un artículo, «Hablemos de tu proyecto» cambia de documento, y la llegada a `#contact` usa los mismos tiempos y la misma luz.

| Tiempo | Suceso |
|---:|---|
| 0 ms | El navegador guarda la vista, coloca la página y sitúa el foco. Nada de eso se ve |
| 0–200 ms | La vista anterior se apaga con la curva de las capturas entre artículos y crece un 1,2 % |
| 90–530 ms | La nueva se enciende con la curva de la apertura y se asienta desde el 101,8 % |

- **Siempre dura lo mismo.** No depende de la distancia. Medido en local, el primer fotograma de la fusión sale entre 20 y 45 ms después de pulsar y todo termina antes de 600, salvo en la primera llegada.
- **Poco solape.** Cuando la vista nueva empieza a leerse, la anterior ya casi no está. Con más solape, dos textos a la vez parecen una doble exposición, sobre todo hacia Contacto, que comparte formulario con el pie.
- **La luz del estudio.** Está fija detrás de las dos vistas, en `::view-transition`, con los tintes del hero al 62 %. Solo se ve donde ambas son translúcidas, así que no hay fondo vacío ni nada más que animar. No subirla: teñiría el blanco de lectura.
- **La escala nunca baja de 1.** Por debajo asomarían los bordes de la imagen.
- **Primera llegada.** La primera vez que se pinta una sección, la gráfica prepara sus degradados y no entrega fotogramas: unos 100 ms en escritorio y 300 en un teléfono simulado, siempre con la gráfica en frío. La fusión espera cuatro fotogramas con la vista anterior a la vista. Así no aparece a medias. Las siguientes llegadas no esperan. No devolver ese tiempo rebobinando la animación: se vería un paso atrás.
- **Las secciones se preparan.** Al señalar o enfocar el enlace, el cerebro y el relieve de las preguntas se piden si aún no estaban. Al llegar, cada sección se asienta de una vez, sin sumar su entrada a la fusión.
- **Qué conserva cada una.** Inicio muestra el cerebro formado. Proyectos se abre por su primer proyecto, con la captura ya revelada, porque en pantalla el desplazamiento elige el proyecto y el pie siempre se alcanza desde el último. En ventanas bajas, donde el muro no sigue el desplazamiento, queda el que estaba elegido. Las preguntas mantienen la respuesta abierta. Contacto mantiene lo escrito, los avisos y la confirmación.
- **Interrumpir.** Gana el último enlace pulsado y no hay cola. Escape, o pulsar algo del destino, termina la fusión en el acto, y el clic llega a lo que se ha pulsado. Mientras aún se ve el menú o el pie, mandan sus enlaces. La segunda pulsación de un doble clic se descarta. La rueda y el dedo mueven la página nueva desde el primer momento. Al girar el teléfono a mitad, la sección se vuelve a colocar.
- **Dirección.** Cambia como en un ancla: `#projects`, `#faq`, `#contact` o ninguna, con el idioma. Atrás devuelve al punto de partida. Si la dirección del pie ya tenía ancla, la primera vez que se usa Atrás en una pestaña Chrome va a esa sección, igual que con un ancla nativa.
- **Alternativas.** Sin View Transitions con tipos, el cuerpo de la página se apaga en 170 ms, cambia y se enciende en 380 sobre el mismo blanco. Con movimiento reducido el cambio es directo. Sin JavaScript, o antes de que cargue, son anclas. Con Ctrl, ⌘, Mayús o Alt decide el navegador.
- **Reutilizarlo.** En un enlace a una sección de la misma página basta con `<a href="#faq" {...passage}>`, en un componente de cliente. Si la sección necesita prepararse o asentarse, se apunta con `register`, en `passage/stops.ts`.
- **Revisión.** Probar los enlaces del menú y del pie en ambos idiomas, dos veces cada uno, porque la primera puede estrenar dibujos. Pulsar dos enlaces seguidos, hacer doble clic, usar la rueda y Escape a mitad, girar el teléfono y usar Atrás y Adelante. Comprobar que el foco de teclado se ve en el destino y que con el ratón no aparece. Repetir sin la API borrando `Document.prototype.startViewTransition` antes de pulsar.

### Cerebro de partículas

La pieza se dibuja como un grabado de puntos: en sombra y dentro de los surcos el grano es más grande y oscuro; en las crestas iluminadas se afina y deja ver el fondo. El modelo contiene 13 807 muestras de la corteza y el shader reparte diez granos alrededor de cada una, 138 070 en total. Algunas crestas llevan neuronas, esferas con reflejo y halo propios.

La tinta usa los tonos de la página. El fondo del surco queda entre Morado y Amatista, como el botón principal, y sube por Orquídea hasta Ciruela 300 en las crestas. No oscurecer los surcos por debajo de Morado: a tamaño real se leen casi negros y se separan del resto de la portada. Los impulsos son una versión más viva del mismo morado.

La superficie se esculpe fuera de línea en [scripts/brain/build.mjs](scripts/brain/build.mjs) a partir de los 8625 vértices originales. Un cierre morfológico da una superficie continua. Los surcos trazados a mano (Silvio, central, temporales) sirven de semilla a un patrón de activación e inhibición que completa los giros, y el cerebelo recibe láminas finas. Al final se descartan las muestras que no asoman en ninguna pose permitida.

Cada fotograma tiene dos pasadas. La primera escribe solo profundidad con un disco inclinado por muestra, de modo que los lóbulos se ocultan entre sí desde cualquier ángulo. La segunda dibuja el grano. La luz principal llega desde arriba a la izquierda y acompaña al puntero hasta unos 20°, lo que hace correr el brillo por los giros.

El impulso avanza por el camino más corto sobre la corteza: corre por las crestas y se frena en los surcos. El recorrido se calcula en un worker y solo se suben a la GPU unos 56 KB por impulso. Una lente amplía la zona bajo el puntero, un resorte amortigua la inclinación y cada clic inicia un impulso local. La sombra ajusta su tamaño y opacidad según la altura de la pieza.

**Entrada.** Con puntero fino la pieza se forma con sus propios granos, los mismos que quedan después en movimiento. No hay relevo de imagen ni pausa. Cada grano llega en corriente junto a sus vecinos, frena y se posa. El orden cruza la pieza desde la luz y dura 2,3 s. El reloj, el vaivén y la luz corren desde el primer fotograma, y el impulso de apertura sale mientras se posan los últimos granos. La escena arranca en cuanto está lista: en local, unos 0,35 s después de abrir la página y 1,3 s en la primera visita de un Chrome recién instalado. La escena se pide después de la primera pintura, cuando los fotogramas llegan a su ritmo (`calm.ts`). La duración se ajusta en `FORMATION`, en `scene/motion.ts`, y el recorrido en `shaders/formation.ts`.

**Ritmo.** En pantallas de 60 a 119 Hz se dibuja cada fotograma, porque siempre hay un impulso cruzando la corteza. En las más rápidas, y solo mientras nadie toca la pieza, se dibuja uno de cada dos, tres o cuatro, sin bajar nunca de 60 por segundo: el vaivén avanza menos de 0,1 px en cada uno. La entrada, el puntero y las pulsaciones usan todos los fotogramas de la pantalla. El movimiento sigue el reloj, así que la velocidad es la misma. Lo decide `scene/rhythm.ts`.

**Nitidez.** El lienzo se ajusta a la rejilla de píxeles físicos y su resolución es siempre un múltiplo exacto de ella: dos muestras por píxel por debajo de densidad 1,5 y una a partir de ahí, con un máximo de densidad 2. Así el navegador no lo remuestrea. Los surcos se llenan de tinta y las crestas quedan limpias, porque a densidad 1 el contraste entre ambos define la forma más que el grano. Si la media baja de 45 fps en dos tramos seguidos de 45 fotogramas, la resolución pasa al 75 % y después al 58 %. Al volver a la portada se prueba de nuevo con toda la calidad, dos veces como mucho.

| Archivo en `public/media/hero` | Función | Bytes |
|---|---|---:|
| `brain-poster.webp` | Primer fotograma, de 1280 × 1280 con transparencia. Solo se descarga sin soporte AVIF | 599 712 |
| `brain-poster-1280.avif` | Póster para escritorio y tableta | 463 064 |
| `brain-poster-960.avif` | Póster para móvil vertical y apaisado | 208 221 |
| `brain-depth.webp` | Máscara de cuatro cuadrantes para la formación | 52 474 |
| `brain-surface.bin` | Superficie esculpida, diez bytes por muestra | 138 070 |

Cada visita descarga como mucho un póster, elegido con `picture`. En pantallas táctiles, con movimiento reducido o sin JavaScript es la imagen definitiva. En el resto es la reserva y no se descarga de entrada: `picture` elige una imagen vacía. Se pide si a los 1,5 s no hay lienzo o si la escena falla, y aparece con un fundido a los 2,4 s. Si llega más tarde, lo releva ya formada, sin repetir la entrada. La escena 3D se solicita al hidratar la página con puntero fino, capacidad de hover, pestaña visible, cerebro en pantalla, movimiento permitido y WebGL 2 disponible. Al salir de pantalla o cambiar de pestaña, el lienzo pasa a renderizar bajo demanda. La versión táctil, el movimiento reducido y la falta o pérdida de WebGL o del worker conservan el póster.

**Mantenimiento.** Para cambiar la forma, editar `build.mjs` y ejecutar `node scripts/brain/build.mjs`. El resultado es determinista. Si cambian la forma, la pose, la luz, los shaders o el impulso de apertura:

1. Montar `BrainCanvas` con `running={false}` en una página temporal, en una caja de 640 px a dos muestras por eje, y capturarla con fondo transparente.
2. Ejecutar `node scripts/brain/assets.mjs captura.png` (Node.js 22.18 o posterior). Genera el WebP, los dos AVIF, la máscara de formación y la tarjeta social.
3. Comparar el póster con la escena ya formada en escritorio. El relevo se ve retrasando `brain-surface.bin` más de 3 s.

La cámara, la pose, la inclinación y la luz se declaran una sola vez en `scene/config.ts`, que también leen los scripts. `build.mjs` se detiene sin escribir si el modelo sale casi vacío. Si la inclinación máxima aumenta, ampliar también las poses de visibilidad de `build.mjs`.

### Muro de proyectos

Los cinco proyectos son pantallas grandes sobre un muro curvo que gira cuando la persona lo pide. Solo se ve la imagen del proyecto actual. La captura es el panel: sin tarjeta, sin fondo de color y sin barra de navegador.

- **Un protagonista.** El muro es convexo: el proyecto actual es el punto más cercano y los vecinos se alejan. A los lados solo hay pantallas en reposo, iguales y sin imagen ni nombre, así que el actual queda siempre entre dos planos idénticos. No volver a mostrar las capturas laterales: compiten con la del centro.
- **Pantallas en reposo.** Son cristales claros, blancos arriba y lavanda abajo, con un filo blanco por dentro y dos reflejos diagonales. Una onda de partículas, como la de la tarjeta social, nace junto al canto interior y se abre hacia afuera. El canto es una segunda capa detrás del cristal: se abre con el giro y se cierra al quedar de frente. Canto, sombra, reflejos y onda salen del ángulo de cada panel (`--away`). Los reflejos tienen una capa por lado, espejo de la otra, y se relevan al cruzar el centro, así que un giro interrumpido no da saltos. La captura actual lleva debajo la misma pantalla, visible mientras la imagen se descarga.
- **Anticipación.** Al señalar un panel lateral, o su flecha si está activa, los reflejos y la onda se deslizan un 5 % hacia afuera en 720 ms y la sombra gana cuerpo. Al pulsar avanzan el doble. El área de pulsación no se mueve. Con movimiento reducido solo cambia la sombra.
- **Un eje.** Título, panel, nombre, tipo, acciones y paradas comparten el centro de la pantalla. Bajo el panel solo van nombre, tipo y acciones. El resto se lee en los detalles.
- **Los proyectos pasan con el desplazamiento.** El escenario queda fijo y cada 60 % del alto de la ventana (`--travel`, en `wall/wall.module.css`) gira el muro un proyecto, en ambos sentidos. Un desplazamiento rápido pasa por todos los intermedios. Tras el último queda un descanso de 0,7 tramos (`--pause`): termina de girar y se ve quieto antes de soltarse. Los puntos, el teclado, el arrastre y los paneles laterales colocan la página en la parada elegida. Por debajo de 34 rem de alto la sección no se fija y se usan esos controles. La lógica está en `wall/use-scroll-turn.ts`.
- **Salida del muro.** Al acabar el recorrido, el escenario no arranca de golpe. Parte de la quietud y alcanza la velocidad de la página en 64 centésimas de pantalla, mientras el muro se aleja un 6 % y se disuelve en la luz. Las acciones y la línea se apagan antes, y las preguntas suben al hueco. Está ligada al desplazamiento, así que al subir ocurre al revés y se puede parar a mitad. Solo anima `translate`, `scale` y `opacity`. El retraso (32) debe ser la mitad del recorrido (64): con otra proporción vuelve el tirón. Con movimiento reducido, o si el navegador no liga animaciones al desplazamiento, el muro sale con la página. Está en `wall/leave.module.css`.
- **Flechas del muro ocultas.** No se muestran ni se pueden pulsar, por decisión provisional. Se recuperan con `showArrows`, en `wall/ProjectsSection.tsx`. Lo que sigue sobre ellas describe su diseño al activarlas. Las flechas de los artículos no cambian.
- **Cambiar de proyecto.** El teclado, el arrastre y los paneles laterales permiten dar vueltas completas en ambos sentidos. Retroceder desde Center Quest lleva al sistema de solicitudes y reclamos. Los puntos eligen el recorrido más corto y muestran el nombre del proyecto al señalarlo o enfocarlo. A partir de 60 rem las flechas flanquean el panel. Por debajo acompañan a los puntos. En pantallas táctiles el gesto vertical sigue siendo de la página.
- **Flechas.** Siguen la línea del botón del hero. En reposo son su círculo blanco, con el canto de las pantallas laterales y un trazo amatista de nodo, fibra y punta. Al señalarlas o enfocarlas, la superficie del botón brota del nodo y cubre el disco: el trazo pasa a blanco justo en el borde de la tinta, la fibra se estira y el disco se eleva 2 px. Al salir, la tinta vuelve al nodo. No dejarlas amatista en reposo: esa superficie pertenece al botón principal.
- **Pulsar una flecha.** El disco se comprime y la fibra se recoge. Al soltar, la flecha cruza el disco en 520 ms mientras entra la siguiente, y una media luna sale hacia el lado del giro. Cada pulsación cambia de proyecto de inmediato. Varias seguidas alargan el mismo recorrido, sin reiniciarlo. En pantallas táctiles la tinta cubre el disco al tocar y se retira cuando la flecha ha cruzado. Con el teclado, la flecha del lado elegido cruza su disco sin encenderlo. El área de pulsación queda fija en 52 × 52 px en escritorio y 44 × 44 px en móvil. Con movimiento reducido solo cambia el color.
- **Giro.** El muro gira en 720 ms. La posición `--at` sigue al puntero durante el arrastre y puede superar una vuelta en ambos sentidos. Cada panel ocupa la posición `--slot` más próxima al recorrido. El canto, la sombra y los reflejos comparten su reloj, `--turn`: 1200 ms en la primera llegada, 720 ms en cada giro y seguimiento directo durante el arrastre.
- **Línea de proyectos.** Una fibra une cinco nodos, uno por proyecto, con áreas de pulsación de 44 × 44 px. El impulso amatista marca el proyecto actual y enciende la fibra a su alrededor. Al girar, la fibra encendida se adelanta en 420 ms y el impulso la recorre en 720 ms: entre dos paradas se afila y al llegar recupera su cuerpo. La forma sale de la posición, así que también sigue el arrastre. Al pasar del quinto al primero, sale por la derecha y entra por la izquierda. Al retroceder hace el recorrido inverso. Los nodos van en Orquídea porque Ciruela 300 no llega a 3∶1 sobre blanco. Con movimiento reducido, la selección cambia de inmediato.
- **Señalar un punto.** El nodo se enciende y la fibra se adelanta hasta él por el lado que recorrerá el muro. Del nodo sube un hilo y del hilo brota el nombre del proyecto. Al pulsar, el impulso recorre la fibra ya encendida. El foco de teclado muestra el mismo nodo, hilo y nombre. Por debajo de 40 rem el nombre se centra sobre la línea, sin hilo.
- **Revelado en grano.** La primera vez que se ve el muro, la captura se forma sobre la pantalla en reposo en 1200 ms. En cada giro, los puntos revelan la nueva captura desde el borde que se acerca al centro en 800 ms. La anterior se disuelve en 360 ms y deja ver su pantalla en reposo.
- **Coste del giro.** La máscara de puntos se desplaza con el elemento `picture` y la imagen compensa el recorrido en sentido contrario. Las medidas del recorrido se actualizan con `ResizeObserver`. Al pasar de largo, el muro salta a su parada fuera de pantalla y cancela los pasos pendientes.
- **Preparación gráfica.** Tras 1,5 s desde la carga y seis fotogramas estables, la portada puede preparar los efectos por piezas. En táctil espera 1,8 s y prepara solo dos paneles. Un gesto cancela las copias, sus fotogramas y la espera compartida. Se omite con ahorro de datos, movimiento reducido o colores forzados y tras completarse en la misma pestaña. La luz se pausa al salir de la portada y Preguntas detiene la preparación de figuras adicionales al dejar de verse.
- **Acciones.** «Ver detalles» y «Visitar el sitio» comparten material y tinta con las flechas. En reposo, la primera reúne el lavanda junto al círculo del botón del hero, con un marco de cuatro esquinas alrededor de un nodo. La segunda es blanca y lleva la flecha del muro en diagonal. Al señalarlas o enfocarlas, la tinta sale de detrás del círculo, o del nodo de la flecha, y cubre el botón. La etiqueta se repite en blanco dentro de la tinta, así que cambia de color justo en su borde. Al salir, la tinta vuelve a su origen. No dejarlas amatista en reposo.
- **Pulsar una acción.** La superficie se comprime y el marco se recoge sobre su nodo. Al soltar, el marco crece hasta salir del círculo mientras nace otro. En «Visitar el sitio», la flecha sale por el borde y entra la siguiente. Ambos recorridos duran 520 ms. El área de pulsación no se mueve. En los artículos, «Visitar el sitio» conserva la tinta y prescinde del recorrido, que necesita JavaScript. Con movimiento reducido solo cambia el color.
- **Detalles.** El panel central y «Ver detalles» llevan al artículo del proyecto. Con Ctrl o ⌘, los dos lo abren en otra pestaña. Los enlaces mantienen el idioma. Los paneles laterales siguen girando el muro.
- **Teclado y lectores.** Solo se lee y se tabula el proyecto que está delante. Al cambiar, se anuncia su nombre. Las flechas del teclado pasan los proyectos mientras el muro está a la vista, sin enfocarlo antes: ← y → dan la vuelta completa, y ↑ y ↓ dejan seguir a la página en el primero y el último. Si el foco está en un control del muro, pasa al mismo control del proyecto nuevo.
- **Otras condiciones.** El muro es el mismo en móvil y escritorio. Con movimiento reducido cambia sin giro ni grano. Sin JavaScript los paneles van uno debajo de otro, con su propio enlace al artículo.
- **Medidas.** El panel ocupa hasta el 64 % del ancho en escritorio y el 88 % en móvil, y cede para que todo quepa en una pantalla. Los ajustes son `--step` (ángulo), `--cap` y `--w` (ancho), en `wall/wall.module.css`. Al añadir o quitar un proyecto no hay que tocar el giro.
- Un sitio público ofrece «Visitar el sitio» en otra pestaña.
- **Qué muestra cada captura.** Center Quest, la fundación y FDI enseñan la primera pantalla de su portada. La de la fundación no lleva personas. El sistema de llamadas tiene abiertos los grupos Campaigns y Yards del menú, y el de solicitudes, el de Correo.
- **Descarga por orden.** La captura que está delante se pide cuando la portada ya ha cargado. Sus dos vecinas, al empezar a desplazarse. Las demás, y la onda de las pantallas en reposo, al asomar el muro o al señalar un enlace que lleva a él. Mover el puntero no descarga nada, porque no dice adónde se va. Con ahorro de datos o una red lenta solo se piden las vecinas y la onda. Lo decide `wall/use-supply.ts` con `data-near` y `data-wave`.
- **Nitidez.** Cada captura de escritorio existe en seis anchos, de 960 a 3840 px. `webSizes`, en `shots.ts`, pide un archivo más ancho que el panel, y el muro y el artículo lo comparten para descargarlo una sola vez. El script añade un enfoque leve que compensa el suavizado del navegador al reducir la imagen.
- Para cambiar una captura, guardar `<proyecto>-web.png` a 3840 × 2400 (una ventana de 1440 × 900 o de 1280 × 800 a la densidad que dé ese ancho) o `<proyecto>-phone.png` (390 × 844 a densidad 2) y ejecutar `node scripts/projects/assets.mjs carpeta`. Basta con incluir las que cambian. Genera los AVIF de cada tamaño y un WebP en `public/media/projects`, que sirve de reserva y de imagen social del artículo. Partir siempre del PNG: un AVIF obtenido de otro AVIF se ve borroso. Las capturas de sistemas internos se hacen en local, contra una API simulada. No usar nunca datos de clientes. Quitar también logos, créditos y cualquier nombre de empresa. Revisar después el texto alternativo en `lib/projects/es.ts` y `en.ts`.
- Para cambiar la onda de las pantallas en reposo, editar `scripts/projects/rest-wave.mjs` y ejecutar `node scripts/projects/rest-wave.mjs`. Genera `rest-wave.avif`, de 1600 × 893 px y 34 321 bytes, con el color de Ciruela 450 declarado en `app/globals.css`. Sirve para los dos lados y solo se descarga desde 60 rem de ancho. En pantallas menores quedan el cristal y sus reflejos.
- Para revisar la interacción, probar en ambos idiomas el paso de los cinco proyectos al bajar y al subir, el desplazamiento rápido, el enlace directo a `#projects`, las acciones, los puntos, el arrastre con ratón y dedo, el cursor y la pulsación sobre un panel lateral, el teclado y la vista de detalles.

### Artículos de proyecto

- **Portada continua.** Cada artículo tiene dirección, título, descripción e imagen social propios. La cabecera distribuye el regreso al muro, el logo y las flechas en dos columnas iguales alrededor del centro. La captura 8∶5 conserva ese eje. El título del proyecto usa Geist y la frase de apertura usa Newsreader Italic. La lectura se organiza en una columna centrada de hasta 39 rem.
- **Luz de la hoja.** El fondo lleva la luz del hero, más tenue. La franja iluminada cae sobre la columna de lectura, que sigue blanca. La penumbra queda en dos esquinas: violeta frío arriba a la derecha y lavanda abajo a la izquierda. La cruzan los haces de 49° y 41°, con el mismo grano. La capa no se desplaza con la página. Los haces avanzan con la lectura y se detienen con ella. Con movimiento reducido, o si el navegador no permite ligar la animación al desplazamiento, no se mueven.
- **Intensidad de la luz.** Son los dos porcentajes de `.sheet`, en `article/sheet.module.css`: 56 % en la esquina superior y 42 % en la inferior. No subirlos: lo principal del artículo es el texto. En un teléfono el texto pasa sobre las esquinas teñidas. El contraste calculado del párrafo en el punto más oscuro es de 5,2∶1.
- **Sitios.** Las rutas `/proyectos/center-quest`, `/proyectos/manos-que-ayudan` y `/proyectos/fdi` presentan una crónica por capítulos y el enlace público. Los artículos de la fundación y FDI muestran la captura móvil más abajo, con un pie propio.
- **Sistemas.** En `/proyectos/llamadas-y-tickets` y `/proyectos/solicitudes-y-reclamos` se describe un caso de uso. Cada módulo se puede abrir con ratón, dedo o teclado y comparar con otro. Dos columnas presentan qué permite hacer y hasta dónde llega. En pantallas estrechas se apilan. Solicitudes incluye una captura móvil. Ambos artículos identifican la demostración con datos ficticios.
- **Ver detalles.** Al abrir desde la portada, el muro retrocede y la captura viaja con su sombra durante 700 ms. Se amplía un 3,5 % durante el primer tercio del recorrido y se asienta en la portada del artículo. La luz del fondo se enciende a la vez. La cabecera, el título, la categoría y la introducción aparecen de forma escalonada. En pantallas de menos de 40 rem de alto se deja más tiempo para que la captura despeje el título.
- **Lectura inmediata.** Ninguna transición entre páginas retiene el desplazamiento. Su capa no recibe el puntero, y la rueda, el dedo o las teclas de desplazamiento la terminan al instante. Si no se toca nada, se ve completa. Tampoco se adelantan fuentes al pasar de una página a otra: Chrome trababa la rueda segundo y medio después.
- **Navegación.** Todos los enlaces del muro y de los artículos son de documento, también el logo. El navegador puede anticipar la carga al señalarlos. El logo lleva al principio de la portada, lejos del muro, y la captura se despide con un fundido. Si se abre el artículo mientras el panel aún gira, se usa un fundido. Los navegadores sin soporte para View Transitions y las personas que reducen el movimiento acceden al documento directamente.
- **Entre artículos.** Las flechas superiores y los enlaces del pie siguen el mismo ciclo. El logo mantiene su posición y el título acompaña el sentido de la navegación. La luz del fondo sigue encendida. La imagen anterior se disuelve en 425 ms y los puntos del muro revelan la nueva en 715 ms. El navegador puede conservar el fotograma anterior hasta 450 ms mientras decodifica la captura. Con movimiento reducido, el cambio es directo.
- **Contacto.** El pie ofrece «Hablemos de tu proyecto» junto a «Proyectos», con el mismo trazo sin disco. Lleva a la portada, ya colocada en `#contact`.
- **Flechas del artículo.** Son las del muro. En el pie, cada una ocupa el borde exterior de su mitad, el texto queda en el eje y al señalar el enlace se enciende su disco. «Proyectos» lleva el mismo trazo sin disco, y la fibra se estira al señalarlo. Al cambiar de artículo, la cabecera nueva llega con la flecha encendida y completa el cruce.
- **Desplegables.** Los 22 módulos conservan los controles nativos de apertura y cierre. El espacio se abre en 420 ms y se recoge en 320 ms. El texto y el signo de apertura acompañan el movimiento. Sin soporte para animar el contenido de `details`, la lectura y el teclado siguen disponibles.
- **Regreso.** «Proyectos» devuelve la captura al muro en 700 ms con la misma elevación y desaceleración de la entrada. El título de la sección, la ficha y los controles aparecen por etapas. En móvil vertical el título espera a que la imagen deje espacio. Si la captura está fuera de pantalla al volver desde el pie, aparece directamente en el muro con un fundido ascendente.
- **Foco al volver.** «Ver detalles» aparece en reposo, también con Atrás. El foco pasa al título de la sección, sin contorno, y Tab continúa por ese botón.
- **Posición.** El parámetro `project` permite al servidor componer el muro en la posición correcta sin repetir el revelado, incluso desde un enlace externo. Antes de medir el regreso por «Proyectos», se coloca el muro en su ancla. Atrás conserva el historial y la posición de lectura del navegador. Las flechas de la cabecera y los enlaces del pie recorren los artículos en círculo.
- **Revisión.** Probar el clic sobre la captura, Enter en «Ver detalles», el regreso desde cabecera y pie, la salida por el logo, Atrás y Adelante, los extremos del ciclo, la apertura de módulos y la lectura sin JavaScript. Confirmar en ambos idiomas que el logo, la imagen y los títulos se mantienen centrados y que no hay saltos al cargar imágenes. Comprobar que la columna de texto se lee sobre blanco y que la luz no parpadea al pasar de un artículo a otro.

### Preguntas frecuentes

Seis preguntas preceden al contacto. Los textos en español e inglés viven en `lib/faq/`. Describen los servicios, la integración con sistemas existentes, el costo, el cronograma, la garantía y el soporte. En cada respuesta, los puntos del relieve forman una escena que ilustra la idea central. La tinta y la luz conservan los tonos del cerebro.

- **El signo es el de Geist.** El «?» que cierra cada pregunta se dibuja con el contorno exacto de la tipografía, en `Mark.tsx`. El carácter sigue debajo, transparente, para copiar, buscar y leer en voz alta. El dibujo nunca se mueve ni se deforma: solo cambia la tinta que lleva dentro. Al señalar la pregunta, la tinta asoma por el gancho y el punto, cuadrado como en la letra, se redondea. Al pulsar, la tinta recorre el signo entero y sale por el punto. El punto crece un 15 % al señalarlo y un 30 % al abrir: tiene que quedar aire hasta el gancho. Si se tocan, o si la línea que sale es tan gruesa como la letra, se lee «2».
- **La fibra central.** Son dos hebras finas que giran una alrededor de la otra, con una vuelta cada 120 px. La de delante es más ancha y más oscura, y la de detrás se aclara. Va de ciruela claro, arriba, a amatista, y sus extremos se deshacen más allá de la primera y la última pregunta, así que las dos uniones tienen fibra a ambos lados. Al señalar una pregunta, la fibra se curva apenas hacia ella.
- **Un solo trazo.** Al pulsar, del punto, que sigue redondo y entero, sale un hilo de un píxel. Nace en ciruela claro, toma la amatista en unos 100 px y sigue por el labio inferior de la bocina hasta la fibra encendida. No oscurecer ni engrosar su arranque: junto al signo se lee como un subrayado. Es una única forma, sin empalmes, dibujada en `thread.ts`. El labio superior, con luz, se separa del hilo en la garganta. Los dos salen de la fibra sin esquina, con su mismo ancho y su mismo tono, y junto a ellos las hebras se juntan en una. No añadir más líneas ni poner una bola en el cruce.
- **La bocina, grabada a puntos.** Entre los dos labios, la superficie se dibuja con una trama fina, como las figuras: el grano engorda en sombra y se afina con luz. La trama no se mueve. La bocina pasa por debajo, así que no hay centelleo mientras se abre. Junto a la fibra se disuelve y deja la boca abierta.
- **Nitidez de la unión.** El lienzo lleva dos muestras por píxel por debajo de densidad 1,5. El hilo mide un píxel físico, o un píxel CSS a partir de densidad 1,75, y va centrado en una fila. Con la pregunta abierta, el punto del signo se dibuja en ese mismo lienzo, centrado en un píxel, y el de la letra se encoge debajo. Así sale redondo y simétrico. Cada grano de la trama cae en el centro de un píxel. Las medidas están en `bridge/grid.ts`: si dejan de ser píxeles enteros, a densidad 1 vuelven a verse granos borrosos y a saltos.
- **Una línea por pregunta.** Si a la pregunta la precede una frase, como «Ya tenemos un sistema.», esa frase va encima, al 88 % del cuerpo y separada por 0,3 em. Se escribe aparte, en `before`, dentro de `lib/faq/`. La pregunta solo se parte si la columna es más estrecha que ella.
- **Lista en calma.** Las preguntas cerradas van en Pizarra. Al señalarlas pasan a Morado y se acercan 3 px a la fibra. La abierta va en amatista y gana peso con un trazo de 0,014 em, que no cambia el ancho de las letras ni parte la línea por otro sitio. Las divisiones miden un píxel físico y se pierden antes de llegar a la fibra.
- **Soltar.** Al elegir otra pregunta, el hilo anterior se recoge en el signo y la bocina vuelve a la fibra, en unos 220 ms. Las dos preguntas se mueven a la vez y cada una parte de donde esté, así que se puede cambiar a mitad del recorrido. La forma está en `bridge/horn.ts` y los tiempos, en `bridge/pull.ts`.
- **La señal.** Sale del signo a los 90 ms, cruza el hilo en 270 ms y baja por la fibra en 340 ms, con una estela corta y el violeta de los impulsos del cerebro. El hilo tiembla un instante cuando toca la fibra. Mientras tanto se apaga la respuesta anterior, la nueva se descubre desde el lado de la fibra y sus granos vuelven al paisaje. A los 480 ms, cuando la señal baja por la fibra, sale de su pie un frente que recorre el relieve. Cada grano del relieve cuelga de su propio muelle y continúa desde donde esté.
- **Una escena por respuesta.** Las figuras son cuerpos macizos en tres dimensiones, grabados a puntos como el cerebro. Sus granos salen del relieve y suben en 1,1 s. Cada grano cede su sitio a la superficie en cuanto llega, de abajo arriba, así que la figura termina sin granos sueltos. Al irse, el recorrido es el inverso y dura 0,4 s. La escena dura 3,3 s y después queda quieta. Al pasar el puntero, la figura se inclina apenas hacia él, los puntos de debajo se abren y todo vuelve a su sitio.
- **Nitidez de las figuras.** El lienzo tiene los píxeles físicos de la pantalla, sin límite de densidad: tres por píxel CSS en un teléfono de densidad 3. Por debajo de densidad 1,5 lleva dos muestras por píxel en cada eje, salvo si pasa de 12 millones de muestras. El tamaño en CSS cae en la rejilla de la pantalla y el navegador no lo remuestrea. En reposo siempre se usa la resolución completa. Durante el movimiento se adapta al rendimiento del dispositivo.
- **Superficie y granos.** Cada cuerpo se construye dos veces a partir de las mismas medidas: como superficie de triángulos, que es lo que se ve en reposo, y como nube de granos, que solo aparece al formarse y al deshacerse. La luz se calcula en cada píxel de la superficie. Al cambiar una pieza, las dos cambian a la vez.
- **La trama.** Los puntos están fijos a la pantalla, cada uno centrado en un píxel, y la figura pasa por debajo. Por eso las caras no hacen aguas. Van al tresbolillo: a densidad 1, uno cada 2 píxeles en cada sentido, 3 a densidad 2 y 4 a densidad 3. Sobre una aguada tenue, el punto engorda con la sombra hasta cerrar la cara. En las luces se limita la cobertura de los puntos pequeños según su área para conservar el detalle. Los ajustes están en `screen.ts`.
- **Piezas lisas.** En los trazos, las esferas, los biseles, los marcos estrechos y los cantos bajos la trama no cabe y saldría cortada. Van en tinta continua, con un reflejo corto de la lámpara. `satin` lo decide pieza a pieza cuando el criterio automático no sirve. No llevar la trama a un trazo fino: a densidad 1 se deshace.
- **Separación de los granos.** Es la de los granos en vuelo y la del sobre del contacto. Se mide en píxeles físicos: 2,6 a densidad 1, 3,25 a densidad 2 y 3,9 a densidad 3. Se ajusta en `studio.ts`.
- **Contornos y esquinas.** Cada arista es una línea continua de al menos un píxel físico y 0,78 píxeles CSS, un poco por delante de sus dos caras. Las siluetas se suavizan con cuatro muestras por cada píxel del lienzo. La proyección conserva la perspectiva al interpolar las caras y sus aristas. Solo el mapa de luz y partículas guarda profundidad lineal. En `plank.ts`, Earcut triangula la cara con todas sus aberturas para respetar la pantalla descentrada de la ventana y las seis perforaciones de la rueda grande.
- **Luz de estudio.** La luz principal llega desde arriba a la izquierda, con un relleno tenue. Un reflejo estrecho sigue los biseles y una luz rasante perfila los cantos oscuros. El teléfono lleva superficies lisas en sus piezas pequeñas. En sombra la superficie se cierra en tinta y en las caras iluminadas queda casi blanca. Las piezas vecinas cierran la luz en rincones y contactos, y cada una deja una sombra corta sobre la de atrás. La superficie mira 36 puntos alrededor y 24 hacia la lámpara. Con menos, las piezas lisas muestran manchas. El tono más oscuro es Morado. Sin halos, desenfoques ni resplandores.
- **Qué tapa a qué.** Una primera pasada escribe la profundidad de las superficies. La segunda las pinta en una hoja del tamaño de la figura, con su propia profundidad, y la pasa al lienzo. El relieve y los granos en vuelo leen el mismo mapa: el relieve se aparta de la silueta y se suaviza mientras la figura está formada. Si una pieza nueva ocupa más que las actuales, ampliar `HALF`, en `sheet.ts`.
- **Horizonte fijo.** En dos columnas, la altura del paisaje y de la figura se calcula con la respuesta más larga. Así el horizonte no salta al pasar de una pregunta a otra.

| Pregunta | Escena |
|---|---|
| Tipo de proyectos | El código se escribe en una ventana web y delante sube un teléfono con su interfaz. |
| Sistema existente | Una base de datos y un módulo externo se responden: un impulso por cada flecha, en direcciones opuestas. |
| Costo | Tres controles se ajustan y se apilan cinco monedas, sin importe ni divisa. |
| Plazos | Las agujas de un reloj avanzan mientras se iluminan los hitos de un cronograma sin fechas. |
| Errores | Las dos puntas de una señal cortada vuelven a su sitio y una marca de verificación sustituye a la cruz. |
| Soporte | Dos engranajes giran en sentidos opuestos y se detienen con los dientes encajados. |

- **Dos columnas.** Desde 64 rem de ancho, el título se centra sobre dos mitades separadas por la fibra. Ambas dejan el mismo margen junto a ella. Las filas de la izquierda comparten altura. La sección ocupa el alto de la ventana y, en pantallas grandes, los márgenes y las filas dejan de crecer para no abrir huecos. A la derecha, la respuesta comienza a la altura de la primera pregunta. El relieve se ajusta al espacio libre bajo el texto. Siempre hay una respuesta abierta. Pulsar la misma pregunta repite la animación.
- **Una columna.** La primera pregunta se abre al entrar. Cada botón despliega la respuesta completa con su relieve de borde a borde. Pueden quedar varias abiertas a la vez. El lienzo pasa a la última y deja una copia estática en las anteriores. Si a varias les falta la suya, hace una en cada fotograma. Al girar el teléfono se recalculan las copias. Por debajo de 38 rem, la segunda frase del título ocupa su propia línea.
- **Tipografía.** «Sin rodeos.» va en Newsreader Italic a 340 de peso, casi al cuerpo de Geist y en un amatista que tira a tinta. El título aparece con el desplazamiento: 12 px y un fundido, donde el navegador permite ligarlo. La apertura de cada respuesta va en Newsreader a 400 y contesta por sí sola en una frase. El resto va en Geist, con un ancho máximo de 34 em.
- **Teclado y buscador.** En dos columnas, ↑, ↓, Inicio y Fin recorren la lista y abren la respuesta. En una columna son botones normales y la línea del signo termina en el cruce de cada fila. Buscar en la página encuentra también lo cerrado y lo abre. Cada pregunta tiene dirección: `/#faq-cost` llega con ella abierta.
- **Relieve a demanda.** El código WebGL 2 se descarga al acercarse a la sección. Con movimiento habilitado, la figura espera a que se vea la mitad de su hueco. Solo dibuja mientras algo se mueve y el lienzo está en pantalla. No empieza hasta que los sombreadores están compilados. Al salir de pantalla devuelve la memoria de la hoja y del mapa de profundidad; lo dibujado sigue en el lienzo. La rejilla del relieve se sube una sola vez y cada fotograma envía ocho bytes por grano. Los granos y las superficies de las figuras también se suben una vez: después solo se envía dónde está cada cuerpo.
- **Cuerpos en un worker.** Un worker construye los cuerpos de cada escena, de una en una: primero la respuesta que se ha pedido y después, con todo quieto, las demás. Si se pulsan varias seguidas, las intermedias no se construyen. Las superficies no dependen de la medida y se hacen una sola vez. Las nubes de granos se rehacen si la escala cambia más de un 4 % o si cambia la densidad de la pantalla, y mientras llegan se ven las anteriores. Sin worker se construyen en la página, en partes de 4 ms por fotograma o de 8 en los ratos libres.
- **Equipos lentos.** Si la media baja de 45 fps en dos tramos seguidos, el lienzo lleva el 60 % de las muestras por eje mientras algo se mueve, y si no llega a una por píxel la trama se sustituye por su tono medio. En reposo vuelve a tenerlas todas. Las copias quietas de una columna se guardan siempre a resolución completa.
- **Sin relieve.** Sin WebGL 2, o con colores forzados, queda el texto sin hueco. La unión usa un lienzo 2D propio, así que no depende de WebGL. Con colores forzados desaparece y el subrayado marca la pregunta abierta. Con movimiento reducido, las figuras y la unión aparecen ya formadas. Sin JavaScript se lee todo abierto, en una columna. Los navegadores que no reconocen `(scripting)`, como Chrome anterior al 120, reciben esa misma versión.
- **Revisión.** Probar en ambos idiomas la primera llegada a la sección, varias preguntas seguidas sin esperar, el cursor sobre cada pregunta cerrada, la unión de la primera y de la última, el paso del puntero sobre el relieve, ↑ y ↓, la búsqueda del navegador y `/#faq-cost`. En el teléfono, abrir tres respuestas, cerrar una, volver a abrirla y girarlo. Cambiar el ancho de la ventana a ambos lados de 64 rem. Si se toca una figura, compararla al 200 % en densidad 1, 2 y 3.
- **Propiedades registradas.** `@property` vale para todo el documento, aunque se declare en una hoja con nombre propio. `--reach`, `--flight` e `--impulse` son del muro. No reutilizar esos nombres aquí.

### Contacto

La portada termina en `#contact`. Un sobre de partículas conecta la invitación con el botón de envío. La luz de estudio reaparece a la izquierda, con un reflejo lavanda y el grano de la portada. El formulario queda sobre la parte más clara del fondo. Los textos están en `lib/contact/`.

- **Retícula.** Desde 64 rem, dos columnas iguales sobre el fondo blanco, con los márgenes del resto de la página. A 1440 × 900 son 545 px, 126 de separación y 545. El título, el correo y la escultura van a la izquierda y el formulario, a la derecha. Todo empieza en el borde izquierdo de su columna. No ponerle tarjeta, borde ni sombra, ni centrar los textos.
- **Alineación de las columnas.** El título y «¿Quién nos escribe?» comparten el borde superior. Las cuatro primeras filas reúnen los campos a la derecha y el texto y el sobre a la izquierda. El correo directo y el botón de envío comparten la quinta fila mediante `subgrid`. Sus centros coinciden aunque el mensaje crezca o aparezca un aviso.
- **Invitación.** Las dos líneas en Geist y Newsreader Italic, la descripción y la dirección de correo comparten el margen óptico izquierdo.
- **Aire para la escultura.** El sobre se centra en el espacio entre la descripción y la fila del correo. El ancho de la columna y la separación entre campos limitan su tamaño. Al crecer el mensaje, el lienzo se adapta al nuevo alto y mantiene nítidos los pliegues del sobre.
- **Altura.** La composición se centra cuando la ventana tiene altura de sobra. Un mensaje largo crece hacia abajo, sin mover lo que se está leyendo.
- **Una columna.** El contacto directo sigue a la descripción. La escultura lo separa de los campos. A 390 × 844 px ocupa 137 px y deja el primer campo a unos 390 px del inicio de la sección. El botón ocupa todo el ancho hasta 30 rem y el aviso va debajo.
- **Quién escribe.** La primera fila ofrece Empresa, Emprendimiento e Independiente, sin ninguna marcada. Cada una es un campo pequeño: palabra, icono al final y su tramo de línea, y entre las tres llenan el ancho. Al elegir, el impulso recorre su tramo, lo deja en amatista con el nodo al final y el icono cambia a la marca de verificación, como en los demás campos. Sin pastillas, anillos ni fondos: desentonaban con el formulario. Entre la pregunta y las opciones hay 8 px más que en los otros campos, que se descuentan del sitio del aviso: la separación entre filas no cambia. Son botones de radio nativos. Si el formulario mide menos de 24 rem se retiran los iconos y la línea encendida marca la elección.
- **El nombre de la empresa.** Solo se pide, y entonces es obligatorio, si se elige Empresa. Desde 36 rem, la línea del nombre cede la mitad en 460 ms y la de la empresa ocupa su sitio: el formulario mide lo mismo y ni el botón ni la escultura se mueven. No darle una fila propia en escritorio, porque desplazaría el botón y obligaría a rehacer el lienzo. En un teléfono se abre debajo del nombre en el mismo tiempo, y el sobre no se vuelve a dibujar porque no cambia de sitio. Al cambiar de opción deja de contar, no se envía y pierde el foco, pero lo escrito se conserva por si se vuelve. La regla es `isAsked`, en `validate.ts`.
- **Campos.** Quién escribe, nombre, correo y mensaje, a la misma distancia unos de otros: `--pitch`, 116 px a 1440 × 900 y 86 a 390 × 844. Cada campo es una línea de un píxel físico. Al entrar, un impulso de puntos la recorre y la deja en amatista. El icono de cada campo cambia a una marca de verificación cuando el dato es válido y queda un nodo de 5 px al final de la línea. Si hay que corregirlo, la línea se interrumpe y el aviso aparece debajo, en un espacio ya reservado. El texto de entrada mide al menos 16 px.
- **Campos iguales.** «¿Qué servicio te interesa?» es un `textarea` de respuesta libre, pero vacío no se distingue de los demás: un renglón, con las letras a la misma altura. El renglón y la separación se redondean a píxeles enteros para que todos caigan igual en la pantalla. Crece renglón a renglón hasta siete, sin animación, y después se desplaza por dentro. Al borrar o vaciar el formulario vuelve a su alto. Lo hace `field-sizing`. Donde no existe, `use-grow.ts` lo mide al escribir, al pegar, al vaciar y al cambiar el ancho.
- **Cuándo avisa.** Al salir de un campo en el que se ha escrito, o al enviar. Nunca mientras se escribe por primera vez. El aviso se retira en cuanto deja de ser cierto. Al enviar con errores, el foco va al primero. Enter pasa al campo siguiente y envía cuando el formulario está completo.
- **El sobre y las ondas.** Tres placas biseladas forman el cuerpo, el bolsillo inferior y la solapa del sobre. En `fabric/letter.ts` las rectas se unen a los arcos por tangencia y la solapa lleva un filete interior paralelo al borde. Los granos y las caras usan esos mismos contornos. En `paper.ts`, la solapa gira alrededor de su borde superior al escribir y al enviar. Detrás salen dos ondas simétricas de nueve fibras cada una. La fibra central de la derecha se ensancha al llegar al botón.
- **La escultura sigue al formulario.** El nombre intensifica la tinta de la onda derecha. El correo acerca las ondas y eleva ligeramente el sobre. El mensaje baja la solapa. Con los tres, el hilo llega hasta el botón. El orden no importa y el resultado es el mismo. Quién escribe no la mueve, aunque sin elegirlo el hilo no llega al botón. La empresa solo provoca un impulso de respuesta. La escultura sabe si cada campo sirve, nunca lo que dice, y no reacciona a cada tecla.
- **La unión con el botón.** La onda derecha desciende en curva y llega horizontal al extremo redondo del botón. El sombreador calcula el descenso con la distancia que mide `place.ts` entre los dos centros. Los últimos granos toman el color del botón, así que no hay costura. Largo y radio se miden en la página: ver `place.ts` y `fabric/arm.ts`. Por eso el botón no se levanta al señalarlo y oscurece menos que el del hero.
- **Enviar.** La flecha sale del botón convertida en puntos y la señal recorre el hilo. El sobre se endereza y se cierra durante el envío. Al confirmarse, el hilo suelta el botón, la invitación y los campos se retiran y las mismas fibras se trenzan en una marca de verificación. No hay relevo de imagen: cada grano de la marca viene de su fibra. Con la simulación, el recorrido dura unos 2 s. El texto aparece en cuanto se conoce el resultado, sin esperar a la marca.
- **Confirmación.** Releva a la sección entera, en una capa que no cambia su altura ni desplaza la página. La marca queda en el centro de la columna izquierda y el mensaje en la derecha, sobre el mismo eje horizontal. En una columna forman un grupo centrado en lo que la persona está viendo. Recibe el foco y se queda hasta pulsar «Enviar otro mensaje», que recorre el camino inverso y vuelve al primer campo. Son transiciones: se pueden interrumpir a mitad.
- **Si falla.** El motivo sustituye al aviso, el botón pasa a «Reintentar envío», todo lo escrito se conserva y el sobre recupera su inclinación. Nada cambia de sitio.
- **Botón.** Es el del hero, a la medida de su etiqueta: 256 × 60 px a 1440 × 900, con 32 px entre el texto y el disco, una flecha en lugar del globo y una sombra más ligera. No darle un ancho fijo ni estirarlo en escritorio. «Enviar mi mensaje», «Enviando…» y «Reintentar envío» ocupan el mismo sitio, así que mide lo mismo en los tres estados. Son las dos únicas superficies sólidas de amatista de la portada y nunca coinciden en pantalla.
- **Aviso.** Desde 36 rem el aviso queda a la derecha del botón y comparte su centro vertical. En el resto va debajo. Mide entre 14 y 16 px. Al conectar el servicio se retira y el botón se queda donde está.
- **Llegar.** El botón del hero es un enlace a `#contact`. La portada se funde con la sección, sin recorrido, y el foco pasa al título. Al señalarlo se prepara la escultura. Cada artículo ofrece el mismo enlace en su pie, con el idioma en la dirección.
- **Correo.** La invitación «Escríbenos directamente» y la dirección de `lib/site.ts` forman un enlace de correo. El icono de copia se alinea con la dirección y conserva un área táctil de 44 × 44 px. Al copiar, el icono se convierte en una marca de verificación y «Copiado» ocupa el renglón de la invitación durante 2,4 segundos. Si el navegador deniega el permiso, queda seleccionada solo la dirección.
- **Desde las preguntas.** El texto sube ligeramente y las líneas se extienden al entrar en pantalla en los navegadores que admiten animaciones vinculadas al desplazamiento. El foco muestra el contenido de inmediato. Las partículas forman el sobre y sus ondas en 1,15 segundos.
- **Dibujo.** El sobre usa el mismo renderizador que las figuras de las preguntas. Al final de la entrada, las superficies relevan a los granos de abajo arriba, con la misma trama, perspectiva, luz y cuatro muestras por píxel en las siluetas. Al enviar, el papel vuelve a ser partículas antes de recogerse. Las ondas y la marca se dibujan siempre en granos. El impulso cruza las fibras y el papel con el mismo cálculo. Al tocar `figures/modeler.ts` o los sombreadores compartidos, revisar ambas secciones. Un worker teje las fibras fuera del hilo principal y se despide al acabar. En reposo o fuera de pantalla no se dibuja, y fuera de pantalla se devuelve la memoria de la hoja y del mapa.
- **Alternativas.** Sin WebGL 2, o con colores forzados, el sobre, las ondas y la confirmación se dibujan en SVG. Con movimiento reducido se pasa de un estado a otro sin recorrido. Sin JavaScript se leen el título, el texto y el correo, y el formulario no se muestra porque no podría responder. Si se pulsa antes de que cargue el guion, `method="dialog"` impide que lo escrito acabe en la dirección.
- **Revisión.** Probar en ambos idiomas la llegada desde el hero y desde un artículo, las tres opciones, ir y volver de Empresa con su nombre escrito, los campos en distinto orden, el envío vacío, un correo incompleto, el fallo, el reintento y otro mensaje. Escribir, pegar y borrar un mensaje de varios renglones. En el teléfono, enviar con la escultura fuera de pantalla y repetirlo en horizontal. Comprobar que las columnas miden lo mismo y que el correo directo y el botón de envío comparten el mismo eje horizontal entre 1024 y 2560 px de ancho.

#### Conectar el servicio real

El formulario es una demostración: no envía, guarda ni registra nada, y lo dice bajo el botón. `submitContactForm(data)`, en `lib/contact/submit.ts`, es el único punto que hay que cambiar.

1. Sustituir su cuerpo por la petición. Debe resolverse solo si la solicitud quedó registrada y rechazarse en cualquier otro caso, también si se agota el tiempo de espera.
2. Cambiar `contactMode` a `"live"`. Retira la nota de demostración y usa la confirmación definitiva, que ya está escrita en los dos idiomas. Añadir el aviso de privacidad que corresponda.
3. Repetir la validación en el servidor. `lib/contact/validate.ts` no depende del navegador y se puede importar allí. Limitar también la longitud de cada campo y la frecuencia de envíos.
4. Adaptar en `tests/contact.test.mjs` la prueba del envío simulado.

Para ver el fallo durante la demostración, usar un correo terminado en `@error.test`. Tarda 0,9 s, como los envíos correctos.

### Pie de página

La portada se abre con el logo en pequeño y se cierra con su nombre a todo el ancho, tallado en el papel. Las letras no tienen color propio: existen por la luz. Es el único gesto del pie. Debajo queda una sola línea: los derechos y las redes a la izquierda, las cuatro secciones y el regreso al principio a la derecha.

- **La letra es la del logo.** `name/letters.ts` guarda los ejes de cada trazo, medidos sobre el archivo original. Coinciden con él al 99 %, y una prueba lo comprueba. No sustituirla por una tipografía parecida.
- **Un surco en V.** Cada trazo baja hasta su eje y vuelve a subir. La cara que mira a la lámpara es papel y la otra se cierra en tinta, con los tonos del cerebro. El borde deja una sombra corta dentro del surco y un filo de un píxel cierra la silueta por el lado de la luz, que sobre blanco se perdía. No llevar aquí la trama de puntos: en un trazo de 15 px se deshace.
- **Sale de la luz.** La lámpara es la de toda la página, arriba a la izquierda. Junto a ella la tinta es pálida y gana cuerpo hacia la derecha. En reposo queda más clara que el botón de envío, que conserva el protagonismo. No subir `PALE` ni la parte fija de `rich`, en `name/light.ts`.
- **Entrada.** El nombre espera como una marca de agua. Cuando se ve la mitad, la luz lo cruza de izquierda a derecha en 1,5 s y lo talla a su paso. Los enlaces no se mueven y responden desde el principio.
- **La lámpara sigue al puntero.** En el pie se acerca a él: las letras de debajo se aclaran, las lejanas se oscurecen y cada sombra cambia de lado. Al salir, vuelve a su sitio. En pantallas táctiles sigue al dedo y un toque breve completa el recorrido. Todo parte de donde esté y se puede interrumpir.
- **Volver al principio.** Es la flecha del muro girada hacia arriba, con su disco, su tinta y su recorrido al pulsar. El disco no gira, para que su luz siga llegando desde arriba. Al pulsar, la lámpara se retira y el nombre vuelve al papel. Se talla de nuevo en la siguiente visita. La página se funde con la portada, sin recorrido, igual que con «Inicio».
- **Enlaces.** Inicio, Proyectos, Preguntas frecuentes y Contacto, con la línea del menú: al señalarlos, un nodo sale de la primera letra y deja una fibra de un píxel. Al pulsarlos, la página se funde con la sección, sin recorrido: ver «Paso entre secciones». En la portada son anclas y la dirección conserva el idioma. `SiteFooter` sin `here` escribe direcciones completas para usarlo en otra página. El foco pasa al título de la sección, o al logo al volver al principio.
- **Redes.** Instagram y LinkedIn son dos dibujos sueltos, en reposo sin fondo ni borde, con la pizarra de los enlaces. Miden 18 px, hasta 22 en pantallas grandes, dentro de una superficie de 44 × 44 px que no se ve. Comparten marco, de 3 a 21 en una retícula de 24, para que cada borde caiga en un píxel entero, y un trazo de 1,5. No añadir los colores de cada marca ni etiquetas.
- **Señalar una red.** La amatista vuelve a trazar el icono desde abajo a la izquierda, donde nace también la fibra de los enlaces, en 320 ms, y se retira por el mismo camino en 240. A la vez, un disco de niebla con canto lavanda se abre detrás y el icono crece un 8 %. Al pulsar, icono y disco se comprimen, y al soltar sale una onda amatista que se apaga en 560 ms. El teclado muestra el mismo estado al enfocar. El área de pulsación no se mueve. Con movimiento reducido solo cambian el color y el fondo.
- **Direcciones de las redes.** Se escriben en `SOCIAL_PROFILES`, en `lib/site.ts`. Sin dirección, el icono se ve en desarrollo, sin enlace ni foco, y no se publica. Una dirección sin https o que solo lleve a la página de inicio de la red cuenta como vacía. La fila se compone igual con dos, una o ninguna.
- **Qué no lleva.** Ni descripción, ni correo, ni botón de contacto: están justo encima. Tampoco textos legales, porque todavía no existen. Los artículos conservan su propio pie.
- **Los ejes de Contacto.** Desde 64 rem, el nombre ocupa la retícula completa y «Inicio» empieza donde el formulario. Entre 1024 y unos 1200 px no caben así y se alinean a la derecha. De los derechos a la primera red y de «Contacto» al regreso hay la misma medida, `--gap`. Por debajo de 64 rem comparte la columna de Contacto.
- **En un teléfono.** Las dos palabras se apilan como en el logo. Debajo van los derechos y las redes, y LinkedIn queda sobre el eje del regreso. Los enlaces forman dos columnas a la medida de sus letras, con «Preguntas frecuentes» arriba para dejar libre la esquina del pulgar. No volver a dos columnas iguales: a 320 px se montaban. Por debajo de 20 rem, o con el texto al 200 %, todo pasa a una columna.
- **Distancia a Contacto.** Desde 64 rem, el nombre queda tan lejos del botón de envío como el título del borde de la ventana, entre 1,25 y 2 pasos del formulario. Son 188 px a 1440 × 900, antes 255. Para lograrlo, el pie sube `--footer-lap` sobre el hueco que Contacto deja abajo y esa sección lo reserva, así que un mensaje largo no alcanza el nombre. Las medidas comunes, `--contact-pitch`, `--contact-start` y `--footer-lap`, están en `app/globals.css`. Entre el nombre y la fila hay medio paso.
- **La luz no se corta.** `footer/light.module.css` retoma los focos y los haces de Contacto donde esa sección termina, `--footer-lap` por debajo del borde del pie, y los disuelve en blanco. Si cambian allí, repetir los números aquí. Para comprobar la unión, amplificar el contraste de una captura.
- **Nitidez.** El lienzo tiene los píxeles físicos de la pantalla, cae en su rejilla y promedia ocho muestras en cada uno. De cada píxel se guarda la distancia a su eje y hacia qué lado queda, una vez por tamaño. Con la dirección, el fondo del surco y las uniones son una línea. Antes se deducían de los píxeles vecinos y ocupaban una franja de dos. Después solo cambia la luz. Las transiciones suaves de las curvas son intencionadas: es la pared que gira ante la lámpara.
- **A demanda.** El código WebGL 2 se descarga al acercarse. Un worker mide el surco y el lienzo aparece ya tallado. Solo dibuja mientras la lámpara se mueve y el nombre está en pantalla.
- **Alternativas.** Con movimiento reducido el nombre aparece ya tallado y la lámpara no sigue al puntero. Sin WebGL 2 o sin JavaScript queda el dibujo plano, que llega del servidor en SVG, con la cara iluminada en un segundo trazo más fino. Con colores forzados toma el color del texto.
- **Revisión.** Probar en ambos idiomas los cinco enlaces, las redes con y sin dirección, el puntero sobre el nombre, un toque breve, la flecha seguida de otro enlace, el giro del teléfono y el texto ampliado. Con el formulario: errores, un mensaje de siete renglones y la confirmación.

## Organización del proyecto

| Archivo o módulo | Responsabilidad |
|---|---|
| `app/page.tsx` | Portada y selección inicial del muro en el servidor |
| `app/layout.tsx` | Idioma del documento, tipografía general y transiciones entre páginas |
| `lib/site.ts`, `social.ts`, `metadata.ts`, `structured-data.ts` | Dominio, contacto y redes, qué redes se enseñan, metadatos comunes y datos estructurados de la organización |
| `proxy.ts`, `lib/detect-lang.ts`, `lib/request-lang.ts` | Preferencias de idioma y resolución compartida por petición |
| `lib/translations.ts` | Mensajes de cabecera, portada, pie de página y metadatos, con el mismo contrato en ambos idiomas |
| `lib/projects/` | Orden y direcciones en `routes.ts`. Textos de los proyectos y de sus imágenes en `es.ts` y `en.ts`, con el mismo contrato |
| `lib/faq/` | Orden de las preguntas y contrato en `types.ts`. Preguntas y respuestas en `es.ts` y `en.ts` |
| `lib/contact/` | Campos y contrato en `types.ts`. Textos en `es.ts` y `en.ts`, reglas en `validate.ts` y envío en `submit.ts` |
| `app/proyectos/[slug]/page.tsx` | Dirección y metadatos de cada artículo |
| `components/home/projects/wall/` | El muro. `ProjectsSection.tsx` lo compone en el servidor con `Panel`, `Note` y `Rail`. `Wall.tsx` atiende al puntero, `turn.ts` gira, `use-scroll-turn.ts` sigue el desplazamiento, `leave.module.css` lo despide, `use-keys.ts` atiende al teclado, `use-drag.ts` arrastra y `use-supply.ts` decide cuándo se descargan las demás capturas |
| `components/home/projects/article/` | El artículo: cabecera, hoja, desplegables, luz y pie |
| `components/home/projects/controls/` | Flechas y acciones. `control.module.css` reúne el material, la tinta y la pulsación que comparten |
| `components/home/projects/transitions/` | Transiciones entre documentos: guiones, lo común, del muro al artículo y de un artículo a otro |
| `components/home/projects/shots.ts`, `Capture.tsx`, `rotation.ts` | Capturas y cuenta circular, para el muro y los artículos |
| `components/home/section-title.module.css` | Título de sección, común a proyectos, preguntas y contacto. Sus dos tamaños están en `app/globals.css` |
| `components/home/faq/` | Las preguntas. `FaqSection.tsx` las compone en el servidor con `Item` y `Mark`. `answers.ts` abre y cierra, `gestures.ts` atiende a ratón, dedo y teclado, `state.ts` escribe en el HTML y `landscape.ts` pide el relieve |
| `components/home/faq/bridge/` | La unión entre la pregunta abierta y la fibra. Forma en `horn.ts`, movimiento en `pull.ts` y medidas de cada fotograma en `frame.ts`. Dibujo en `fiber.ts`, la fibra, `thread.ts`, el hilo y los labios, y `mesh.ts`, la trama, con el lápiz de `pen.ts`. `grid.ts` y `place.ts` ajustan las medidas y el lienzo a los píxeles de la pantalla. `orders.ts` lee las hojas de estilo y `bridge.ts` decide cuándo se dibuja |
| `components/home/faq/relief/` | El relieve y sus escenas. `illustration.ts` lleva la escena, `studio.ts` guarda sus cuerpos, `foundry.ts` los encarga a un worker, `idle.ts` los adelanta y `lens.ts` responde al puntero. Formas en `shapes.ts`, punto de vista en `camera.ts`, granos y muelles en `grid.ts` y `membrane.ts`, luz en `light.ts` y dibujo en `painter.ts`, `grain.ts` y `program.ts`. `floors.ts` dice de qué altura sale cada grano. `surface.ts` los une, `stage.ts` mide el hueco y fija la resolución, `canvas.ts` ajusta el lienzo a la pantalla, `thrift.ts` baja la resolución en equipos lentos, `sight.ts` sabe si se ve y `relief.ts` decide cuándo se dibuja |
| `components/home/faq/relief/figures/` | Las seis escenas, en `product.ts`, `plan.ts` y `care.ts`, reunidas en `scenes.ts`. `cast.worker.ts` construye sus cuerpos fuera de la página. Contornos en `outline.ts` y `walk.ts`. Cuerpos en `solids.ts`: placas en `slab.ts`, trazos en `tube.ts`, `skin.ts` y `joint.ts`, y esferas en `ball.ts`. Sus superficies están en `plank.ts` y `sweep.ts`, sobre `shell.ts`. Reparto de los granos en `fill.ts`, `face.ts`, `settle.ts`, `crowd.ts` y `cloud.ts`. `stipple.ts` coloca los cuerpos. `modeler.ts` dibuja las superficies, con los sombreadores de `solid.ts` y la trama de `screen.ts`, en la hoja de `sheet.ts`. `sculptor.ts` lleva las dos pasadas y añade los granos en vuelo, con `pose.ts`, `flight.ts`, `light.ts`, `dot.ts` y `dust.ts`. `rise.ts` reparte el relevo entre unos y otras. `optics.ts`, `press.ts` y `bend.ts` reúnen lo que comparten con la escultura del contacto |
| `components/home/contact/` | El contacto. `ContactSection.tsx` lo compone en el servidor. `channel.tsx` une el formulario con la escultura sin volver a pintar React |
| `components/home/contact/form/`, `email/` | Campos, botón y confirmación. `use-contact-form.ts` lleva los estados y la validación, `controls.ts` lee los campos, `KindField.tsx` pregunta quién escribe, `company.module.css` abre sitio a la empresa y `use-grow.ts`, el alto del mensaje sin `field-sizing`. Correo y copia |
| `components/home/contact/sculpture/` | La escultura. `scene.ts` decide cuándo se dibuja, `mood.ts` lleva los estados, `impulses.ts` los impulsos y `place.ts` mide el hueco. `sculptor.ts` dibuja con los sombreadores de `shaders/`. `weaver.ts` encarga el tejido a un worker. `flat/` es la alternativa sin WebGL 2 |
| `components/home/contact/sculpture/fabric/` | El sobre en `letter.ts`, las ondas en `arm.ts`, la marca trenzada en `cable.ts`, granos de cada fibra en `fiber.ts` y la pareja entre ambos en `weave.ts` |
| `components/home/footer/` | El pie de página. `SiteFooter.tsx` lo compone en el servidor. `FooterLink.tsx` y `TopLink.tsx` son los enlaces y `light.module.css`, la continuación de la luz de Contacto |
| `components/home/footer/social/` | Las redes. `SocialLinks.tsx` decide entre enlace e icono en espera y `glyphs.tsx` guarda los dibujos |
| `components/home/footer/name/` | El nombre tallado. `Name.tsx` lleva el dibujo plano y pide la escena al acercarse. Letras en `letters.ts`, el surco en `groove.ts`, luz en `light.ts`, dibujo en `engraver.ts` y movimiento de la lámpara en `lamp.ts`. `layout.ts` ajusta el lienzo a la pantalla y `groove.worker.ts` mide el surco aparte. `scene.ts` decide cuándo se dibuja |
| `components/home/calm.ts`, `errand.ts` | Espera, por turnos, a que la gráfica vaya al día antes de crear una escena. Encargos a un worker, de uno en uno |
| `components/home/rehearsal/` | Ensayo de lo que hay más abajo, con la portada quieta. `rehearse.ts` copia las piezas y las retira |
| `components/home/travel.ts` | Sección de un ancla, dirección y foco, para `passage/` |
| `components/home/passage/` | El paso entre secciones, sin recorrido. `passage.ts` atiende al enlace, `dissolve.ts` funde las dos vistas, `drawn.ts` espera a la primera pintura, `presses.ts` decide qué hace una pulsación a mitad y `stops.ts` avisa a cada sección. Tiempos y luz en `passage.css` |
| `components/EarlyFont.tsx` | Precarga de las fuentes de entrada, solo para quien llega de fuera |
| `app/fonts/` | Fuentes, licencias y la hoja que declara cada familia |
| `next.config.ts`, `types/avif.d.ts`, `types/woff2.d.ts` | Importación de los AVIF y de las fuentes con `?url` |
| `instrumentation-client.ts` | Limpieza de las marcas de extensiones, solo en desarrollo |
| `app/globals.css` | Paleta, roles, familias, texto base, márgenes, selección, foco y grano. Contiene solo lo que usan la portada y los artículos |
| `components/home/SiteHeader.tsx` | Logo y cabecera, en servidor |
| `components/home/navigation/` | El menú. `Navigation.tsx` lleva las opciones y `use-menu.ts` cierra el panel. Una hoja para las opciones, otra para el panel y otra para su botón |
| `components/home/sections.ts` | Las cuatro secciones, para el menú y el pie |
| `components/home/impulse.module.css` | El impulso que recorre una línea, común al menú y a los campos del contacto |
| `components/home/Hero.tsx`, `HeroContent.tsx` | Estructura del hero, frase editorial y contenido del servidor |
| `components/home/hero.module.css`, `phone.module.css`, `light.module.css` | Retícula y texto del hero, su composición en un teléfono vertical y luz de estudio |
| `components/home/Opening.tsx` | Sincronización de la entrada con la primera pintura |
| `components/ui/button.tsx`, `components/home/sinapsis/` | Botón nativo compartido, globo, reflejos, onda y estados. `Surface.tsx` y `use-sinapsis.ts` sirven al enlace del hero y al envío del formulario |
| `components/home/brain/BrainVisual.tsx` | Póster y planos de formación, en servidor |
| `components/home/brain/entrance.ts` | Decide si la escena forma la pieza o releva al póster, y cuándo se pide este |
| `components/home/brain/BrainStage.tsx`, `use-live-scene.ts` | Eventos del puntero y decisión de cargar, pausar o conservar el póster |
| `components/home/brain/BrainCanvas.tsx` | Une la escena con React: la crea, la pausa y la libera |
| `components/home/brain/scene/config.ts` | Cámara, pose, luz, sombra y canales de impulso |
| `components/home/brain/scene/brain-scene.ts`, `stage.ts` | Bucle y calidad. Las tres pasadas con WebGL 2 |
| `components/home/brain/scene/pose.ts`, `context.ts` | Matrices, luz y sombra de cada pose. El único contexto de WebGL del cerebro |
| `components/home/brain/scene/motion.ts`, `rhythm.ts`, `frame-pacer.ts`, `pixel-grid.ts` | Entrada, resortes y lente. En qué fotogramas se dibuja. Bajada de calidad en equipos lentos. Ajuste a píxeles físicos |
| `components/home/brain/scene/pulses.ts`, `impulses.ts`, `pulse-graph.ts`, `pulse.worker.ts` | Canales, calendario y recorrido de los impulsos por la corteza |
| `components/home/brain/scene/surface.ts`, `surface-url.ts`, `load-surface.ts` | Formato y descarga del modelo |
| `components/home/brain/shaders/` | Formación, oclusión, grano y sombra. `inks.ts` guarda los tonos de la tinta, que comparte el relieve de las preguntas |
| `scripts/projects/assets.mjs` | Compresión de las capturas de proyectos |
| `scripts/projects/rest-wave.mjs` | Onda de partículas de las pantallas en reposo |
| `scripts/brain/` | Vértices originales, escultura de la corteza y recursos derivados |
| `tests/hero.test.mjs` | Pruebas de integración HTTP sin instalar un navegador |
| `tests/brain.test.mjs` | Pruebas de la lógica de la escena, sin servidor |
| `tests/project-pages.test.mjs`, `projects.test.mjs` | Muro y artículos por HTTP. Cuenta circular del giro, sin servidor |
| `tests/faq.test.mjs`, `resolve.mjs` | Preguntas por HTTP y figuras del relieve, sin servidor. El segundo completa las extensiones que Node.js necesita |
| `tests/footer.test.mjs` | Pie por HTTP. Letras contra el logo, surco y lámpara, sin servidor |
| `tests/social.test.mjs`, `render.mjs` | Redes con dos direcciones, una y ninguna. El segundo dibuja componentes del servidor sin levantar Next.js |
| `tests/passage.test.mjs` | Paso entre secciones con una página de mentira: último enlace, interrupciones, alternativas y tiempos. Anclas del pie por HTTP |
| `tests/performance.test.mjs`, `fake-gl.mjs` | Lo que mantiene ligera la página: pausas, memoria, calidad, workers y orden de descarga. El segundo es un WebGL de mentira |
| `tests/effort.test.mjs` | Cuánto trabaja la página: ritmo del cerebro, workers, turnos, ensayo, descargas, clase de los degradados, fuentes y las cuentas de las mediciones |
| `scripts/fonts/` | Reparto de cada fuente en dos archivos |
| `scripts/perf/` | Mediciones con Chrome. `measure.mjs` mide, `compare.mjs` compara, `scenarios.mjs` describe cada recorrido, `load.mjs` la carga, `memory.mjs` una sesión larga y `tour.mjs` los artículos. `visual/` captura la página en estados fijos y compara dos versiones píxel a píxel. `results/` guarda los resultados sin procesar de cada fase. No forma parte de la página |
| `tests/contact.test.mjs` | Formulario y enlaces por HTTP. Validación, envío simulado, estados y tejido de la escultura, sin servidor |

En proyectos, en las preguntas, en el contacto y en el pie, cada pieza tiene su componente y su hoja de estilos, y ningún archivo llega a 140 líneas. Si uno crece, separarlo por tema.

## Rendimiento y validación

El contenido y la marca se presentan desde el servidor. El cliente recibe las etiquetas necesarias para cada control en el idioma seleccionado. La lógica de puntero y los impulsos se mantienen en referencias para evitar renderizados de React por fotograma. Tailwind analiza los componentes TSX de la aplicación. Los recursos de la propuesta se sirven localmente.

La escena del cerebro usa WebGL 2 directamente, como las figuras, el sobre y el nombre: son tres pasadas y no necesitan una biblioteca. Con las mismas matrices y los mismos sombreadores, el resultado coincide píxel a píxel con el que daba Three.js y la página descarga 129 KB menos de JavaScript. El modelo se pide a la vez que el código, los sombreadores se compilan aparte cuando el navegador lo permite y no se dibuja nada hasta tener el primer impulso.

Las mediciones están en [PERFORMANCE.md](PERFORMANCE.md), la primera revisión, y en [PERFORMANCE-PHASE-2.md](PERFORMANCE-PHASE-2.md), la segunda. Estas reglas las sostienen:

- **Nada se crea con la gráfica ocupada.** Crear un contexto de WebGL, cambiar su tamaño o preguntar por una variable detiene la página hasta que la gráfica responde. Esperar a `calm()` antes de crear una escena y a `compiled(gl)` antes de dibujar. `calm()` atiende por turnos: si dos escenas se acercan a la vez, la segunda espera a la primera. También espera a que la página deje de desplazarse un instante, con un máximo de 1,8 s. El relieve de las preguntas se pide pantalla y media antes, con el muro aún fijo, para no coincidir con el último giro.
- **Los degradados grandes comparten clase.** La primera vez que aparece, Chrome compila un programa por cada combinación de tipo de degradado, número de pasos (hasta 4, hasta 8 o más), espacio de color y recorte. Cada uno cuesta entre 20 y 200 ms de gráfica. Por eso la luz del hero, de Contacto y del pie usa `rgb()` y entre 5 y 8 pasos, contando los que el navegador añade en 0 y 100 %, aunque algunos caigan en línea con sus vecinos. No volver a `color-mix(in oklab)` en ellos ni quitar esos pasos. Los reflejos de las pantallas en reposo siguen la misma regla: son un solo degradado partido en el 60 %, para no pasar de 8.
- **Lo que hay más abajo se ensaya.** Tres segundos después de cargar, con la portada quieta, `rehearsal/` pinta sin que se vean una copia del panel central, la de uno lateral, la ficha, la línea, el formulario y el pie, de una en una. Así la gráfica tiene listos sus programas antes del primer desplazamiento. Cada copia se pinta dos veces: como espera antes de llegar y a la vista, moviéndose, porque repintar una parte usa otra variante de cada programa. Dos píxeles hacen de onda de las pantallas en reposo, que aún no se ha descargado. La capa lleva `will-change: transform`: sin ella, su milésima de opacidad se redondea a cero y no se prepara todo. De una pieza con imagen solo asoma una franja de 2 px: entera, contaría como el contenido más grande de la portada y retrasaría su LCP a 3,6 s, aunque nadie la vea. Las piezas se mueven con `translate`, que no cuenta como salto de la página. La línea de proyectos avanza de medio en medio píxel: entre dos píxeles, su fibra y los reflejos de las pantallas que giran usan otro programa. Prepararlo detiene el cerebro unas 16 centésimas, una vez y solo en la primera visita. Sin ello, quien baja con prisa ve la página parada ese mismo tiempo. No descarga nada, no la ven los lectores de pantalla y desaparece con el primer gesto. Si una pieza nueva estrena sombras, máscaras o degradados, añadirla a `PIECES`.
- **Las fuentes no se adelantan dentro del sitio.** Si un documento adelanta fuentes y se llegó a él con una transición, Chrome retiene la página 500 ms a los 1,5 s de abrirla y descarta la rueda. Con el gesto en marcha se nota un frenazo. Si el gesto empieza ahí, se pierde entero hasta soltar. Por eso las familias se declaran en CSS propio y no con `next/font`, que las adelanta siempre, y `EarlyFont` no hace nada si la petición viene del sitio. Al señalar un enlace, Chrome pide la página con `Sec-Fetch-Site: none`, así que también se mira `Sec-Purpose`. Dentro del sitio las fuentes ya están descargadas y el texto no cambia de letra al llegar. El fallo solo se reproduce con la rueda real: el desplazamiento simulado de las herramientas de Chrome no lo muestra.
- **Un contexto por escena.** No crear otro para comprobar si hay WebGL 2.
- **Fuera de pantalla no hay trabajo ni memoria de sobra.** Cada escena se detiene con `Sight` y suelta lo que solo sirve para dibujar.
- **Los cálculos largos van a un worker** con `Errand`, o por partes si dependen de la página.
- **Lo que aparece al pulsar no debe estrenar un dibujo.** La primera vez, la gráfica tarda unas dos décimas en preparar un degradado recortado con `border-radius`, y la respuesta espera. Por eso la onda de los botones acaba en su propio degradado.
- **El lienzo del cerebro toma su tamaño de `brain.module.css`.** Tiene más píxeles que su sitio en la página.
- **El cerebro no se carga con `lazy`.** React retiene hasta 300 ms lo que llega por `Suspense`.

El póster, la máscara y el modelo se importan desde el código, así que Next.js los sirve con la huella de su contenido en el nombre y caché permanente. No enlazarlos por su ruta en `/media/hero`: el navegador podría mostrar un póster guardado con otro color y cambiarlo al llegar la escena. Los planos de la entrada usan Amatista, próximo al morado de los surcos.

Los AVIF se importan con `?url`. Turbopack todavía no lee sus medidas y avisaba por cada uno. La regla está en `next.config.ts`: al añadir un AVIF desde el código, conservar ese sufijo. Las fuentes de entrada también lo llevan, para que la precarga y los estilos pidan el mismo archivo.

Medición local anterior a la sección de proyectos, con Chrome, compilación de producción, caché fría, español, 1440 × 900 y movimiento reducido. Los valores son la suma de `encodedBodySize` por tipo de recurso. La prueba aísla la carga inicial y excluye la escena WebGL diferida, las imágenes y las fuentes. Las cifras dependen del navegador, la compresión y el entorno.

| Recurso | Antes | Entrega | Reducción |
|---|---:|---:|---:|
| JavaScript inicial | 168 251 B | 149 440 B | 11,2 % |
| CSS | 19 760 B | 9257 B | 53,2 % |

Con el logo como enlace de documento, los artículos prescinden de `next/link`: su JavaScript propio baja de 37 346 a 30 365 bytes, de 12 368 a 9775 comprimidos. Son tamaños de los archivos compilados para producción, sin contar los comunes a todas las páginas.

Medición local de la versión del muro ligada al desplazamiento, frente a la galería anterior, con Chrome, compilación de producción, caché fría y español. Son bytes transferidos. «Inicial» incluye los 5 s posteriores a la carga, sin desplazarse.

| Imágenes | Galería | Muro | Diferencia |
|---|---:|---:|---:|
| Escritorio de 1440 × 900, inicial | 613 694 B | 135 072 B | −78 % |
| Escritorio, página completa | 613 694 B | 254 155 B | −59 % |
| Móvil de 390 × 844 a densidad 3, inicial | 544 642 B | 419 868 B | −23 % |
| Móvil, página completa | 638 947 B | 528 374 B | −17 % |

La captura móvil de cada proyecto se descarga al aproximarse a ella en su artículo y no cuenta en la tabla. Falta repetir la medición con el muro actual, con la onda de las pantallas en reposo y con las capturas actuales, que pesan más: entre 53 y 250 KB cada una en una ventana de 1920 × 953 a densidad 1, y entre 37 y 179 KB en un teléfono de 390 px a densidad 3.

En una simulación de móvil de 390 × 844 con red de 1,6 Mbps, 150 ms de latencia y CPU cuatro veces más lenta, el cerebro terminó de aparecer a los 3,2 s. Con el póster único de 854 KB tardaba 6,2 s.

Coste de GPU de la escena en una RTX 4050 portátil, mediana por fotograma: 0,9 ms con ventana de 1920 × 953 a densidad 1 (lienzo de 1276 px) y 2,2 ms con 1536 × 730 a densidad 1,25 (1580 px). La frecuencia de la GPU varía entre medidas, así que solo sirven como orden de magnitud. Al terminar la versión inicial de esta escena, el bucle de JavaScript ocupaba 0,2 ms por fotograma.

Figuras de las preguntas, en la misma máquina y con compilación de producción. Se midió con siete escenas, una de ellas ya retirada:

| Pantalla | Granos por figura, antes | Ahora | Memoria de las siete |
|---|---:|---:|---:|
| 1920 × 953 a densidad 1 | 7700–20 300 | 13 400–32 700 | 3,8 MB |
| 1440 × 900 a densidad 2 | 6700–18 700 | 27 200–65 900 | 7,6 MB |
| 390 × 844 a densidad 3 | 3000–8100 | 11 600–28 000 | 3,3 MB |

En las tres pantallas el movimiento va a 60 fps, con una mediana por fotograma de 0,2 a 1,2 ms de GPU y de 0,5 a 2 ms de JavaScript, sin tareas largas. En reposo no se dibuja. Con la CPU cuatro veces más lenta queda entre 53 y 58 fps, con pausas sueltas al pulsar. La mayor fue de 184 ms, en el teléfono y con la primera respuesta que se pulsó.

Estas cifras son anteriores a las superficies: falta repetir la medición. Cada figura tiene ahora entre 11 000 y 25 000 triángulos, además de sus granos.

Mediciones históricas de la versión anterior del contacto, con dos haces de fibras. Corresponden a la misma máquina y al recorrido de completar, enviar y volver. El nuevo sobre tiene una geometría distinta.

| Pantalla | Granos | Memoria | GPU por fotograma, mediana y máximo |
|---|---:|---:|---:|
| 1920 × 953 a densidad 1 | 47 164 | 2,6 MB | 0,4 y 2,3 ms |
| 1440 × 900 a densidad 2 | 93 118 | 5,2 MB | 0,7 y 1,7 ms |
| 390 × 844 a densidad 3 | 35 960 | 2,0 MB | 0,3 y 0,7 ms |

La tabla se midió con la GPU ya acelerada por otra tarea, entre 0,75 y 1,2 GHz. Si la animación la encuentra en reposo, la mediana sube a entre 1,6 y 4 ms y el máximo, a 12,5 ms. En los dos casos va a 60 fps sin tareas largas. Con la CPU cuatro veces más lenta, el teléfono mantiene 60 fps al escribir y al enviar. Al llegar a la sección baja a 55 fps, con pausas de hasta 76 ms. En reposo y fuera de pantalla no se dibuja. La escena son 27 670 bytes de JavaScript, 11 539 comprimidos, que se piden al acercarse.

En el pie, un worker mide el surco: entre 50 y 100 ms que antes ocupaban el hilo principal. La entrada va a 60 fps, también en un teléfono simulado con la CPU cuatro veces más lenta. En reposo no se dibuja ningún fotograma y no se registraron saltos de maquetación.

### Lista de revisión

- Abrir ambas variantes de idioma. Verificar un único título, dos renglones principales, una frase en cursiva y el botón visible. Se comprobaron 64 combinaciones de tamaño, idioma y tipo de puntero entre 320 y 2560 px de ancho.
- Revisar la navegación con teclado y ratón, y el panel táctil con rotación y Escape. El foco debe distinguirse en la cabecera y el botón. No depender solo del color para identificar la selección.
- Comprobar la lectura sobre el fondo efectivo. En capturas estáticas en ambos idiomas, el contraste mínimo medido en el área de texto fue de 12,21∶1 en el titular, 9,96∶1 en la frase y 6,62∶1 en el párrafo. Comprobar el texto de ejemplo y los avisos con un mínimo de 4,5∶1 y las líneas de los campos con 3∶1 sobre la luz de fondo. El blanco sobre la base amatista tiene 7,4∶1 antes de los reflejos.
- Con movimiento reducido, mostrar el contenido directamente, sin desplazamiento de los planos ni descarga del modelo 3D. Sin JavaScript se mantienen el texto, el logo y la imagen. El menú, el formulario y las reacciones al puntero requieren JavaScript.
- Comprobar que el cerebro se forma en un solo movimiento, el relevo del póster con red lenta, la respuesta al clic y la alternativa sin WebGL. Revisar la pestaña de red al cambiar de dispositivo. En el modo estático no se debe solicitar `brain-surface.bin`.
- Instalar desde el paquete en una carpeta limpia, ejecutar lint, compilar y validar el servidor. Las pruebas automáticas comprueban idioma del HTML inicial, prioridad de la URL, rechazo de cabeceras internas externas, ausencia de vistas auxiliares, pósteres, máscara, modelo, iconos y tarjeta social.
