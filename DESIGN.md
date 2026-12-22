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

**Alcance de la entrega.** Las páginas son `/` y `/projects/[slug]`, una por proyecto. La cabecera, el hero y el cerebro funcionan en español e inglés. Las cuatro opciones de navegación sirven para demostrar el estado activo y la interacción del menú. El botón «Hablemos de tu proyecto» demuestra la interacción visual. No hay páginas de destino, formulario, envío de datos ni agenda conectada. Antes de publicar como sitio comercial se deben definir los destinos, la acción de contacto y el dominio definitivo.

## Ejecución y revisión

El proyecto usa Next.js 16.5.3 con App Router, React 19, TypeScript estricto, Tailwind CSS 4, CSS Modules, Three.js y React Three Fiber. El mínimo de Next.js es Node.js 20.9. Para reproducir la validación se usaron Node.js 24.19 y npm 11.17.

| Paso | Comando | Resultado |
|---|---|---|
| Instalar desde el archivo de bloqueo | `npm ci` | Dependencias locales |
| Revisar cambios | `npm run dev` | [Vista local](http://localhost:3000) |
| Comprobar el código | `npm run lint` | ESLint |
| Compilar para entrega | `npm run build` | Compilación optimizada y chequeo de tipos |
| Servir el resultado | `npm start` | Servidor de producción en el puerto 3000 |
| Probar con el servidor activo | `npm test` | Pruebas de integración con Node.js |

Para la revisión final, detener el servidor de desarrollo antes de iniciar producción en el mismo puerto. Ejecutar las pruebas en otra terminal. Si se usa otro puerto, definir `HERO_URL` con la URL local. No hacen falta claves de API ni un archivo de entorno para ver la propuesta.

- [Español](http://localhost:3000/?lang=es) y [English](http://localhost:3000/?lang=en) son variantes de la misma portada. El parámetro válido tiene prioridad solo en esa petición. Si falta o es inválido, se usa la preferencia compatible del navegador según `Accept-Language`. El idioma de reserva es inglés.
- El servidor entrega el idioma, el titular, la descripción y el marcado estructurado desde el HTML inicial. La cabecera interna de idioma se limpia en `proxy.ts`. Al colocar un CDN delante, conservar la distinción entre idiomas y evitar una única respuesta HTML compartida para todas las visitas.
- La URL canónica y el correo de la organización están en `lib/site.ts`. El manifiesto, favicon, imagen para redes, robots y mapa del sitio son recursos de metadatos. El mapa enumera la raíz y las páginas de proyectos. Las rutas auxiliares como `/design-system`, `/dev` y `/fondo` devuelven 404.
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

`app/layout.tsx` enlaza directamente al JPEG. La portada no lo descarga para mostrar el hero. En producción se usa `SITE_URL` de `lib/site.ts`. Las vistas previas de Vercel usan `VERCEL_URL` si está disponible. Para comprobar una vista previa pública, verificar que tanto el HTML como la URL de `og:image` estén disponibles sin iniciar sesión.

## Dirección visual

El fondo blanco deja espacio para el texto y se tiñe de lavanda alrededor del cerebro. El centro de atención se reparte entre las dos líneas de Geist y la escultura de partículas. El logo funciona como firma de marca. La única superficie sólida de color en reposo es el botón principal.

### Paleta aplicada

Los valores se declaran en [app/globals.css](app/globals.css). La clase `.home-hero` ajusta el grafito del texto sobre blanco. Los componentes usan roles semánticos para sus estados y los pasos de ciruela para la iluminación.

| Color | Hexadecimal | Uso |
|---|---|---|
| Blanco | `#FFFFFF` | Fondo, círculo del icono y texto del botón |
| Tinta | `#1E1B22` | Texto general, selección y fondo de la imagen social |
| Grafito | `#302C35` | Titular y controles de la cabecera |
| Grafito suave | `#443E4B` | Frase en cursiva |
| Pizarra | `#5B5563` | Párrafo y mezcla de navegación inactiva |
| Morado | `#522566` | Selección de navegación, sombras, botón al señalar |
| Amatista | `#7A3A8E` | Acción principal, foco de teclado e indicador |
| Ciruela 450 | `#9451AA` | Centro luminoso del indicador |
| Orquídea | `#AD74C3` | Reflejos del botón |
| Ciruela 300 | `#C190D5` | Reflejo exterior del fondo |
| Ciruela 200 | `#D9B8E6` | Luz de estudio, selección de texto y línea del menú |
| Lavanda | `#EADFF0` | Bordes y halo detrás del cerebro |
| Niebla | `#F8EDFB` | Fondo de selección y menú móvil |

El texto conserva colores sólidos. La iluminación usa tres haces diagonales de 58°, 49° y 41°. El primero permanece fijo. Los otros dos se desplazan en ciclos alternos de 22 y 18 segundos. El reflejo de orquídea respira en 26 segundos. Un grano al 3,2 % suaviza las bandas de los degradados. La zona de lectura conserva una base blanca.

### Tipografía

| Elemento | Familia y peso | Tamaño a 1440 × 900 | Interlineado | Espaciado |
|---|---|---:|---:|---:|
| Titular | Geist 540 | 84,1 px | 1,025 | −0,048 em |
| Segunda frase | Newsreader Italic 430 | 46,7 px | 1,01 | −0,027 em |
| Párrafo | Geist 415 | 19,3 px | 1,54 | −0,009 em |
| Opciones de escritorio | Geist 515 | 15,4 px | 1,3 | −0,015 em |
| Botón principal | Geist 560 | 17 px | 1,6 | −0,014 em |

Las familias variables latinas de Fontsource se alojan en [app/fonts](app/fonts) junto a sus licencias SIL OFL. Geist se registra en el layout. Solo el hero declara Newsreader Italic, reservada a «De principio a fin.» y «End to end.». Los dos archivos suman 93 920 bytes. Se reserva Space Mono como referencia para datos y código, sin descargarla en esta portada.

El titular es un solo `h1` con dos renglones explícitos y una continuación al 55,5 % del cuerpo principal, separada por 0,45 em de la cursiva. La «I» y la «S» tienen compensaciones ópticas propias. El párrafo se equilibra dentro de 42 ch. Los espacios de no separación mantienen unidos «tu empresa», «productos web y móviles» y «e IA» cuando hay espacio. En vertical se aligera el espaciado negativo del título a −0,045 em y el del párrafo a −0,006 em.

### Composición adaptable

- A 1440 × 900, la retícula ocupa unos 1216 px entre márgenes de 112 px. Se reparten 600 px para el mensaje, 96 px para la separación y 520 px para la ilustración. El ancho sigue al navegador y los espacios verticales respetan la dimensión más limitada.
- La cabecera comparte el fondo y reserva un mínimo de 72 px en escritorio. El logo mantiene su proporción y compensa el espacio transparente original. Usar el archivo morado sobre blanco sin modificar el dibujo.
- El escenario ocupa al menos `100svh` y crece con el contenido. La imagen queda debajo del texto en vertical, por debajo de 35 rem de ancho y en ventanas con puntero fino de hasta 34 rem de alto. En móvil apaisado se conserva la distribución lateral compacta cuando hay al menos 35 rem de ancho.
- El botón aprovecha todo el ancho hasta 30 rem. En el diseño apilado, el espacio entre contenido e ilustración es de 36 px. Los márgenes laterales varían entre 20 y 48 px con la configuración base del navegador.

## Movimiento e interacción

La apertura usa pasos de 140 ms. El componente [Opening](components/home/Opening.tsx) coordina las animaciones de una sola ejecución con el primer dibujo del navegador. Una espera máxima de 1500 ms evita que se queden pausadas. Sin Paint Timing o sin JavaScript, la entrada sigue el reloj CSS.

| Tiempo | Suceso |
|---:|---|
| 0 ms | Aparecen logo y luz de estudio |
| 70, 140, 210 y 280 ms | Los cuatro planos de partículas se acercan desde posiciones y ángulos distintos |
| 140 y 280 ms | Entran los dos renglones del titular |
| 420 ms | Aparece la frase en Newsreader Italic |
| 560 ms | Entra el párrafo y comienza a revelarse el volumen del cerebro |
| 700 ms | Empieza la entrada del botón |
| 1680 ms | El reflejo recorre el botón hacia el icono |
| 1820 ms | Terminan la entrada del botón, la luz y la formación del cerebro |

Las cuatro opciones de navegación acompañan los cuatro primeros pasos del texto. La subida usa la curva `cubic-bezier(0.24, 0.66, 0.22, 1)`. La animación inicial respeta el foco de teclado.

### Navegación y acción

- El indicador combina un punto de 6 px con una línea difuminada de 1 px. El punto se desplaza en 420 ms y la línea en 460 ms. Las celdas iguales evitan medir el texto con JavaScript. El estado activo se comunica mediante `aria-pressed`.
- Por debajo de 48 rem la lista se abre con un control de 44 × 44 px. Las filas miden al menos 52 px. Escape devuelve el foco al botón. Seleccionar, salir con el teclado, tocar fuera o cruzar el umbral de escritorio cierra el panel. La selección se conserva al rotar.
- El botón principal tiene una superficie de amatista, borde fino, reflejo diagonal y sombra. La altura normal va de 60 a 68 px con un margen interior de 8 px. En móvil compacto se reduce a 52 px y 6 px de margen. Al señalarlo, la superficie se eleva 2 px sin mover el área activa.
- El icono del globo reúne dos nodos y al activarse muestra un tercero. Una onda parte del punto pulsado o del centro al usar Enter o Espacio. El foco tiene 2 px de contorno y 4 px de separación. El control actual es de tipo `button` y no envía información.

### Cerebro de partículas

El modelo contiene 8625 centros XYZ en `Float32`, ocho granos por centro y 720 partículas del tronco. En total se dibujan 78 345 partículas. Se calculan normales y exposición local para diferenciar crestas y surcos. La luz principal llega desde arriba a la izquierda. El grano fino es translúcido y los nodos reciben un reflejo blanco y un rebote de luz. El sombreado se calcula en el shader, con borde suavizado por disco y dos muestras por eje en el lienzo.

El pulso sigue la red de vecinos según distancia, normal y relieve. Una lente amplía la zona bajo el puntero, un resorte amortigua la inclinación y cada clic inicia un impulso local. La sombra ajusta su tamaño y opacidad según la altura de la pieza.

| Archivo en `public/media/hero` | Función | Bytes |
|---|---|---:|
| `brain-poster.webp` | Original del primer fotograma, de 1280 × 1280 con transparencia. Solo se descarga sin soporte AVIF | 854 122 |
| `brain-poster-1280.avif` | Póster para escritorio y tableta | 533 593 |
| `brain-poster-800.avif` | Póster para móvil vertical y apaisado | 228 251 |
| `brain-depth.webp` | Máscara de cuatro cuadrantes para la formación | 74 052 |
| `brain-points.bin` | Coordenadas del modelo para la escena interactiva | 103 500 |

Cada visita descarga un solo póster, elegido con `picture`. Tiene prioridad alta y permanece visible hasta que la escena haya dibujado su primer fotograma. La escena 3D se solicita después de la entrada con puntero fino, capacidad de hover, pestaña visible, cerebro en pantalla, movimiento permitido y WebGL 2 disponible. Al salir de pantalla o cambiar de pestaña, el lienzo pasa a renderizar bajo demanda. La versión táctil, el movimiento reducido y la falta o pérdida de WebGL conservan el póster.

**Mantenimiento.** Si cambian la pose, la luz o el impulso de arranque, volver a capturar el primer fotograma transparente con la misma cámara y comparar el relevo en escritorio. Si cambia la geometría o su proyección, regenerar también los cuadrantes de profundidad de atrás hacia delante. Los cortes de referencia en el eje Z de vista son −3,5, −3,22 y −3. Generar las dos versiones AVIF desde el WebP original, con calidad 70 y croma 4:4:4. Conservar juntos el modelo, los pósteres y la máscara.

## Proyectos

La sección va después del hero y lista cuatro casos en filas separadas por una línea lavanda. Cada fila enlaza a su página, que explica el problema, lo construido, lo que permite y la tecnología. La sección usa solo Geist y el mismo marco horizontal que la cabecera.

- **Casos anónimos.** No se publican nombre, logo, cifras ni capturas del cliente sin su aprobación. Los textos describen funciones comprobadas, no resultados medidos.
- **Esquemas.** Cada caso lleva un SVG del mecanismo del sistema con la paleta de marca. En la página se indica que no es una captura. Se sustituirán por capturas con datos de prueba cuando el cliente las apruebe.
- **Idioma.** Los enlaces internos conservan `?lang` cuando la petición lo trae.

## Organización del proyecto

| Archivo o módulo | Responsabilidad |
|---|---|
| `app/page.tsx` | Composición de la portada en el servidor |
| `app/projects/[slug]/page.tsx`, `components/projects/` | Página de cada caso, sección de la portada y esquemas |
| `lib/projects.ts` | Textos de los proyectos en ambos idiomas |
| `app/layout.tsx`, `lib/site.ts` | Tipografía general, metadatos, dominio y datos estructurados de la organización |
| `proxy.ts`, `lib/detect-lang.ts`, `lib/request-lang.ts` | Preferencias de idioma y resolución compartida por petición |
| `lib/translations.ts` | Mensajes de cabecera, portada y metadatos, con el mismo contrato en ambos idiomas |
| `app/globals.css` | Paleta, roles, familias, texto base, márgenes, selección y foco. Contiene solo lo que usa la portada |
| `components/home/SiteHeader.tsx`, `Navigation.tsx` | Logo en servidor, controles y estado del menú en cliente |
| `components/home/Hero.tsx`, `HeroContent.tsx` | Estructura del hero, frase editorial y contenido del servidor |
| `components/home/hero.module.css`, `light.module.css`, `navigation.module.css` | Retícula y texto, iluminación de estudio y navegación respectivamente |
| `components/home/Opening.tsx` | Sincronización de la entrada con la primera pintura |
| `components/ui/button.tsx`, `components/home/sinapsis/` | Botón nativo compartido, globo, reflejos, onda y estados |
| `components/home/brain/BrainVisual.tsx` | Visibilidad, eventos del puntero, póster y carga condicional |
| `components/home/brain/BrainCanvas.tsx` | Cámara, escena, resortes, impulsos y ciclo de renderizado |
| `components/home/brain/brain-geometry.ts`, `brain-shaders.ts` | Geometría determinista, propagación de actividad, iluminación y sombra |
| `tests/hero.test.mjs`, `tests/projects.test.mjs` | Pruebas de integración HTTP sin instalar un navegador |

## Rendimiento y validación

El contenido y la marca se presentan desde el servidor. El cliente recibe las etiquetas necesarias para cada control en el idioma seleccionado. La lógica de puntero y los impulsos se mantienen en referencias para evitar renderizados de React por fotograma. Tailwind analiza los componentes TSX de la aplicación. Los recursos de la propuesta se sirven localmente.

Medición local con Chrome, compilación de producción, caché fría, español, 1440 × 900 y movimiento reducido. Los valores son la suma de `encodedBodySize` por tipo de recurso. La prueba aísla la carga inicial y excluye la escena WebGL diferida, las imágenes y las fuentes. Las cifras dependen del navegador, la compresión y el entorno.

| Recurso | Antes | Entrega | Reducción |
|---|---:|---:|---:|
| JavaScript inicial | 168 251 B | 149 440 B | 11,2 % |
| CSS | 19 760 B | 9257 B | 53,2 % |

En una simulación de móvil de 390 × 844 con red de 1,6 Mbps, 150 ms de latencia y CPU cuatro veces más lenta, el cerebro terminó de aparecer a los 3,2 s. Con el póster único de 854 KB tardaba 6,2 s.

### Lista de revisión

- Abrir ambas variantes de idioma. Verificar un único título, dos renglones principales, una frase en cursiva y el botón visible. Se comprobaron 64 combinaciones de tamaño, idioma y tipo de puntero entre 320 y 2560 px de ancho.
- Revisar la navegación con teclado y ratón, y el panel táctil con rotación y Escape. El foco debe distinguirse en la cabecera y el botón. No depender solo del color para identificar la selección.
- Comprobar la lectura sobre el fondo efectivo. En capturas estáticas en ambos idiomas, el contraste mínimo medido en el área de texto fue de 12,21∶1 en el titular, 9,96∶1 en la frase y 6,62∶1 en el párrafo. El blanco sobre la base amatista tiene 7,4∶1 antes de los reflejos.
- Con movimiento reducido, mostrar el contenido directamente, sin desplazamiento de los planos ni descarga del modelo 3D. Sin JavaScript se mantienen el texto, el logo y la imagen. El menú y las reacciones al puntero requieren JavaScript.
- Comprobar el relevo del póster a la escena, la respuesta al clic y la alternativa sin WebGL. Revisar la pestaña de red al cambiar de dispositivo. En el modo estático no se debe solicitar `brain-points.bin`.
- Instalar desde el paquete en una carpeta limpia, ejecutar lint, compilar y validar el servidor. Las pruebas automáticas comprueban idioma del HTML inicial, prioridad de la URL, rechazo de cabeceras internas externas, ausencia de vistas auxiliares, pósteres, máscara, modelo, iconos y tarjeta social.
