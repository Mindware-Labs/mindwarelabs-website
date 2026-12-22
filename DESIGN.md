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

# Mindware Labs · Portada y proyectos

La portada presenta el estudio de ingeniería de software a responsables de negocio y tecnología en Latinoamérica y Estados Unidos. Explica qué construye el equipo, cómo trabaja y qué sistemas ha hecho, y termina en un formulario de contacto. [PRODUCT.md](PRODUCT.md) reúne el público, la voz y los límites de contenido.

**Alcance.** Las páginas son `/`, `/projects/[slug]` (una por proyecto) y `/privacy`, en español e inglés. La portada tiene hero, servicios, proceso, proyectos, estudio, preguntas frecuentes, contacto y pie.

**Antes de publicar.** Definir `RESEND_API_KEY` y un remitente verificado en `CONTACT_FROM` (ver `.env.example`). Sin la clave, el formulario avisa del fallo, conserva el texto y ofrece el correo. Confirmar los nombres de los fundadores, el texto de privacidad y la publicación de las pantallas con cada cliente.

## Ejecución y revisión

El proyecto usa Next.js 16.5.3 con App Router, React 19, TypeScript estricto, Tailwind CSS 4, CSS Modules, Three.js, GSAP y Lenis. El mínimo de Next.js es Node.js 20.9. Para reproducir la validación se usaron Node.js 24.19 y npm 11.17.

| Paso | Comando | Resultado |
|---|---|---|
| Instalar desde el archivo de bloqueo | `npm ci` | Dependencias locales |
| Revisar cambios | `npm run dev` | [Vista local](http://localhost:3000) |
| Comprobar el código | `npm run lint` | ESLint |
| Compilar para entrega | `npm run build` | Compilación optimizada y chequeo de tipos |
| Servir el resultado | `npm start` | Servidor de producción en el puerto 3000 |
| Probar con el servidor activo | `npm test` | Pruebas de integración con Node.js |

Para la revisión final, detener el servidor de desarrollo antes de iniciar producción en el mismo puerto. Ejecutar las pruebas en otra terminal. Si se usa otro puerto, definir `HERO_URL` con la URL local. No hacen falta claves de API para ver la web; solo el envío del formulario las necesita.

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

El fondo blanco deja espacio para el texto y se tiñe de lavanda alrededor del cerebro. El centro de atención se reparte entre las dos líneas de Geist y la escultura de partículas. El logo funciona como firma de marca. En el hero, la única superficie sólida de color en reposo es el botón principal. El resto de la página alterna blanco, niebla, lavanda, amatista y morado para que cada sección se distinga.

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

Las familias variables latinas de Fontsource se alojan en [app/fonts](app/fonts) junto a sus licencias SIL OFL. Geist se registra en el layout. El resto de titulares usa `.display` en Geist 540, con un tope de 6 rem y espaciado de −0,04 em. Solo el hero declara Newsreader Italic, reservada a «De principio a fin.» y «End to end.». Los dos archivos suman 93 920 bytes. Se reserva Space Mono como referencia para datos y código, sin descargarla en esta portada.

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

- La cabecera es fija, se oculta al bajar y vuelve al subir. Cambia a blanco sobre las bandas marcadas con `data-night`. Los enlaces llevan a las secciones y la actual se comunica con `aria-current="location"`.
- Las medidas de las secciones se guardan y solo se renuevan al cambiar el tamaño. La cabecera escribe atributos únicamente cuando algo cambia.
- Por debajo de 48 rem la lista se abre con un control de 44 × 44 px. Las filas miden al menos 52 px. Escape devuelve el foco al botón. Seleccionar, salir con el teclado, tocar fuera o cruzar el umbral de escritorio cierra el panel.
- El botón principal enlaza a `#contact`. Tiene superficie de amatista, borde fino, reflejo diagonal y sombra. La altura va de 60 a 68 px, y a 52 px en móvil compacto. El icono del globo reúne dos nodos y al activarse muestra un tercero.

### Movimiento al desplazar

`components/motion/Motion.tsx` concentra GSAP y Lenis. Las secciones solo declaran atributos y el contenido es visible sin JavaScript.

| Atributo | Efecto |
|---|---|
| `data-rise` | El titular sube por palabras, una vez |
| `data-ink` | El texto del estudio se entinta al leer |
| `data-steps` | Línea de avance del proceso |
| `data-gallery` | Recorrido horizontal de proyectos, solo con puntero fino, desde 56 rem y en horizontal |

- El recorrido usa `position: sticky` y `transform`, sin fijar elementos con GSAP. Con teclado, el proyecto enfocado se lleva a la vista.
- Lenis solo actúa en escritorio con puntero fino. En táctil se conserva el desplazamiento nativo.
- Toda animación sin fin se pausa fuera de pantalla. Las luces del hero lo hacen con `data-away`: si siguen activas, obligan a recalcular estilos en cada fotograma.

### Materia de partículas

Un único lienzo WebGL fijo (`components/matter/`) recorre la página. Las secciones reservan un recuadro con `data-matter="<forma>"` y la nube pasa de uno a otro: cerebro, enredo del descubrimiento, plano del diseño, bloques del desarrollo, sistema entregado y símbolo del logo. `data-matter=""` marca un descanso: la nube se disuelve y el bucle se detiene. En columna, la nube se deshace en un recuadro y se rehace en el siguiente para no cruzar el texto; los recuadros sin nube muestran su imagen de respaldo.

El modelo del cerebro contiene 8625 centros, ocho granos por centro y 720 partículas del tronco: 78 345 en total. En táctil se dibuja un cuarto del polvo. El pulso sigue la red de vecinos, una lente amplía la zona bajo el puntero y cada clic inicia un impulso local.

- **Hilo aparte.** `worker.ts` calcula la geometría, las formas y los impulsos. El hilo principal solo dibuja.
- **Calidad.** El shader se compila en paralelo. Si el equipo no mantiene el ritmo, baja la resolución.
- **Movimiento reducido.** Cada forma aparece quieta y se dibuja bajo demanda.
- **Respaldo.** Sin WebGL o JavaScript se ven el póster del cerebro y las imágenes de `public/media/matter`, capturadas de la propia escena. En escritorio, con la escena lista, no se descargan.

| Archivo en `public/media/hero` | Función | Bytes |
|---|---|---:|
| `brain-poster.webp` | Original del primer fotograma, de 1280 × 1280 con transparencia. Solo se descarga sin soporte AVIF | 854 122 |
| `brain-poster-1280.avif` | Póster para escritorio y tableta | 533 593 |
| `brain-poster-800.avif` | Póster para móvil vertical y apaisado | 228 251 |
| `brain-depth.webp` | Máscara de cuatro cuadrantes para la formación | 74 052 |
| `brain-points.bin` | Coordenadas del modelo para la escena | 103 500 |

**Mantenimiento.** Si cambian la pose, la luz o el impulso de arranque, volver a capturar el primer fotograma transparente con la misma cámara y comparar el relevo en escritorio. Si cambia la geometría o su proyección, regenerar también los cuadrantes de profundidad de atrás hacia delante. Los cortes de referencia en el eje Z de vista son −3,5, −3,22 y −3. Generar las dos versiones AVIF desde el WebP original, con calidad 70 y croma 4:4:4. Si cambia una forma, repetir su imagen de respaldo.

## Secciones

| Sección | Idea visual |
|---|---|
| Servicios | Seis ejemplos que se manejan: hoja de cálculo frente a aplicación, reserva en web y móvil, venta que sincroniza, flujo automático, servidores según visitas y mensaje convertido en datos. Son HTML, no imágenes |
| Proceso | Banda morada. La nube pasa del enredo al sistema terminado en cuatro etapas |
| Proyectos | Pantallas de los sistemas, cada una con su fondo y encuadre |
| Estudio | Solo tipografía sobre niebla |
| Preguntas frecuentes | Lista nativa con `details`, en blanco |
| Contacto y pie | Banda morada, símbolo del logo y formulario |

La demostración de la hoja de cálculo usa tres colores fuera de la paleta para imitar celdas marcadas a mano: `#FFF1A8`, `#FFD9D2` y `#8F1D0C`.

## Proyectos

- **Casos anónimos.** No se publican nombre, logo ni cifras del cliente sin su aprobación. Los textos describen funciones comprobadas, no resultados medidos.
- **Pantallas.** Son la interfaz de cada sistema con datos de muestra. Se cambiaron el nombre, el color de marca y las etiquetas que identificaban al cliente. La cartografía del portal de inmuebles es ficticia. La página lo indica bajo la imagen.
- **Esquemas.** Cada página conserva un SVG del mecanismo, con la nota de que no es una captura.
- **Imagen social.** Cada proyecto usa `public/media/projects/<slug>.jpg`, una ilustración generada que no aparece en la página.
- **Añadir un proyecto.** Textos en `lib/projects.ts`, pantallas en `lib/project-screens.ts`, esquema en `components/projects/` y encuadre en `gallery.module.css`.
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
| `app/globals.css` | Paleta, roles, familias, márgenes y clases comunes (`.night`, `.mist`, `.display`, `.lead`) |
| `app/actions.ts` | Validación y envío del formulario con Resend |
| `app/privacy/page.tsx`, `components/layout/SiteFooter.tsx` | Privacidad y pie |
| `lib/landing.ts`, `lib/demos.ts` | Textos de las secciones y de los ejemplos |
| `components/home/` | Cabecera, hero, luces y póster |
| `components/sections/` | Servicios y sus ejemplos, proceso, estudio, preguntas y contacto |
| `components/matter/` | Lienzo de partículas, formas, hilo de geometría e imágenes de respaldo |
| `components/home/brain/brain-geometry.ts`, `brain-shaders.ts` | Geometría del cerebro, iluminación y sombra |
| `components/motion/Motion.tsx` | Desplazamiento suave y animaciones ligadas a él |
| `components/ui/button.tsx`, `components/home/sinapsis/` | Botón compartido y acción principal |
| `tests/` | Pruebas de integración HTTP sin instalar un navegador |

## Rendimiento y validación

Los textos se presentan desde el servidor. Medición local con Chrome y compilación de producción, recorriendo la portada completa. Las cifras dependen del equipo.

| Medida | Resultado |
|---|---|
| Desplazamiento a 1440 × 900 con CPU cuatro veces más lenta | 17–20 ms de media por sección, p95 de 33 ms |
| Lo mismo antes de pausar las luces y mover la geometría | 36–47 ms de media, p95 de 83 ms |
| Desplazamiento de diseño acumulado (CLS) | 0 |
| JavaScript transferido, con GSAP y Three.js | 345 KB |
| Imágenes de toda la portada en escritorio | 903 KB |

### Lista de revisión

- Abrir ambas variantes de idioma. Verificar un único título, dos renglones principales, una frase en cursiva y el botón visible. Se comprobaron 64 combinaciones de tamaño, idioma y tipo de puntero entre 320 y 2560 px de ancho.
- Revisar la navegación con teclado y ratón, y el panel táctil con rotación y Escape. El foco debe distinguirse en la cabecera y el botón. No depender solo del color para identificar la selección.
- Comprobar la lectura sobre el fondo efectivo. En capturas estáticas en ambos idiomas, el contraste mínimo medido en el área de texto fue de 12,21∶1 en el titular, 9,96∶1 en la frase y 6,62∶1 en el párrafo. El blanco sobre la base amatista tiene 7,4∶1 antes de los reflejos.
- Con movimiento reducido, las formas aparecen quietas y los proyectos en lista vertical. Sin JavaScript se mantienen textos, imágenes y formas de respaldo.
- Comprobar el relevo del póster a la escena, la respuesta al clic y la alternativa sin WebGL. Al pasar por una sección de descanso, el bucle debe detenerse.
- Enviar el formulario vacío y sin clave: el foco va al primer error o al aviso y el texto se conserva.
- Recorrer la página con el tabulador: ningún control debe quedar fuera de pantalla ni perder el foco.
- Instalar desde el paquete en una carpeta limpia, ejecutar lint, compilar y validar el servidor. Las pruebas automáticas comprueban idioma del HTML inicial, prioridad de la URL, rechazo de cabeceras internas externas, ausencia de vistas auxiliares, pósteres, máscara, modelo, iconos y tarjeta social, secciones, enlaces internos, privacidad, formulario e imágenes de respaldo.
