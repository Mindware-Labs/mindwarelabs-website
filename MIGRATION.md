# De Next.js a Astro

Registro de la migración de `mindwarelabs-website` (Next.js 16.5.3, React 19, Tailwind CSS 4) a este proyecto (Astro 7.5.3). Punto de partida: rama `redesign-proyectos`, commit `c1790e5`, diciembre de 2026. El proyecto original no se modificó.

## Qué pasó con cada parte

| En Next.js | Aquí |
|---|---|
| Páginas de servidor que se dibujan en cada petición | 22 páginas compiladas, una por idioma y variante, y `server/negotiate.ts` para elegir |
| `proxy.ts` y la cabecera interna de idioma | `negotiate()`, compartido por desarrollo y producción |
| Componentes de React en servidor | Componentes `.astro` |
| Componentes de React en cliente (navegación, botón, cerebro, muro, preguntas, contacto y pie) | El mismo HTML y una función `mount…` en TypeScript por pieza. Sin React ni otra biblioteca |
| Estado de React del formulario | `form/form.ts` guarda los avisos y `form/view.ts` los escribe en el HTML |
| Contexto de React entre formulario y escultura | El mismo canal, sin contexto: `contact/channel.ts` |
| Motores WebGL, workers, sombreadores, muelles e impulsos | Los mismos archivos, sin cambios en el dibujo |
| Earcut dentro de Three.js | El paquete `earcut`, que es el mismo algoritmo. Three.js queda solo para guiones y pruebas |
| Tailwind CSS | `styles/reset.css` con las reglas base que sí se usaban, y dos clases. El resto ya eran CSS Modules |
| `next/image` | `<picture>` con los AVIF ya generados, y el logo en cuatro anchos con `astro:assets` |
| `lucide-react` | Los diez trazos que se usan, en `ui/icons.ts`. Licencia ISC |
| Metadatos, mapa, robots y manifiesto de Next | `lib/metadata.ts`, `layouts/Head.astro` y tres rutas en `pages/` |
| Precarga de fuentes en el HTML | Cabecera `Link` que el servidor envía solo a quien llega de fuera |
| Hojas de estilo enlazadas | Estilos dentro del HTML: cada visita recibe un documento y no espera otra petición para pintar |
| Páginas con `no-store` | `no-cache` con huella: se comprueba en cada visita, pero Atrás puede recuperarla al instante |

## Lo que se conserva igual

- Todas las direcciones públicas: `/`, `/proyectos/[slug]`, `?lang=`, `?project=`, las anclas de sección y las de cada pregunta. La barra final redirige con 308 y lo desconocido devuelve 404.
- Los textos, los metadatos, los datos estructurados, los iconos y la tarjeta social.
- Las flechas del muro, ocultas con `showArrows`. El formulario, en modo de demostración.
- Las transiciones entre documentos, que ya eran del navegador.

## Diferencias que se pueden notar

- **Página 404.** En Next.js estaba siempre en inglés. Aquí sale en el idioma de la visita.
- **Direcciones de los recursos.** Cambian de `/_next/static/` a `/_astro/`. El cerebro y su máscara ya no tienen una copia en `/media/hero/`, que no se usaba. La tarjeta social conserva la suya.
- **El logo de la portada.** Si el idioma del navegador coincide con el de la página, sube y limpia la dirección sin volver a pedirla, como hacía Next. Si no coincide, carga la portada en el idioma del navegador.

## Decisiones

- **Sin islas de React.** Casi todo el código ya escribía directamente en el DOM. React solo lo conectaba.
- **Sin adaptador de Astro.** La única decisión por petición es elegir un archivo. Un servidor de 80 líneas basta y no ata el sitio a un proveedor.
- **Sin `ClientRouter`.** Las transiciones ya funcionan entre documentos nativos. Un enrutador en el cliente habría añadido JavaScript y cambiado el historial.

## Registro

| Paso | Resultado |
|---|---|
| Auditoría del original y compilación de referencia en una copia aparte | Hecho |
| Proyecto, estilos, rutas y servidor | Hecho |
| Componentes e interacción sin React | Hecho |
| Pruebas, tipos y lint | Hecho |
| Comparación visual | Ver «Comprobaciones» |
| Rendimiento | Ver [PERFORMANCE.md](PERFORMANCE.md) |
