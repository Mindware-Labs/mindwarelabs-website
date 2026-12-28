---
paths:
  - "components/motion/**"
  - "components/home/Opening.tsx"
  - "components/home/Navigation.tsx"
  - "components/home/light.module.css"
  - "components/home/projects/**"
  - "components/home/passage/**"
  - "components/sections/process.module.css"
---

# Movimiento

`Motion.tsx` es el único lugar con GSAP y Lenis. Las secciones declaran atributos: `data-rise` (titular por palabras), `data-ink` (texto que se entinta), `data-dive` (entrada en el cerebro), `data-stack` (paneles apilados), `data-piece` (pieza que se incorpora), `data-steps` (avance del proceso), `data-step-text` (texto de una etapa) y `data-exit` (texto que se va antes de tocar el borde).

- `scenes.ts` guarda las cuentas que comparten GSAP, la cabecera y las partículas: el tramo de la inmersión, la apertura del portal y la posición real de los elementos `sticky`.
- Cada fondo declara su nombre en `data-ground` (`soft`, `tint`, `orchid`, `amethyst`, `night` o vacío para el base) y la cabecera lo adopta. Los colores de cada nombre están en `hero.module.css`. Si no coinciden, se ve una franja.
- Un elemento `sticky` crea contexto de apilamiento. Por eso el fondo del hero va en una capa aparte: dentro, taparía el lienzo de partículas.
- Animar una variable CSS en una sección recalcula todo su contenido. Animar la propiedad en un elemento propio.

- Ningún texto se corta con el borde de la ventana ni con el de otra sección: cada renglón de un titular se desvanece al llegar arriba, y cada bloque de un panel apilado (`data-fade`) se apaga entero antes de que lo alcance el siguiente (`FADE`, en `Motion.tsx`), que además trae un borde suave (`--under`). El desvanecido empieza por encima de donde un enlace deja la sección.
- SplitText envuelve cada renglón en un `div`: los selectores de hijo directo dejan de casar dentro de un titular.
- `--header-space` se escribe en `[data-rail-space]`, no en `html`: allí recalculaba los estilos de toda la página y costaba un tirón de 50 ms.

- Proceso es una sala (`data-room`): a lo ancho, una capa fija pasa de un fondo a otro con toda la ventana. `TURN` y `LAST_TURN`, en `scenes.ts`, fijan el tramo; los usan GSAP, la cabecera y el grano (`uRoom`). `data-roomed` indica que está activa; sin ella vuelven los fondos de cada etapa.
- Dos animaciones de GSAP sobre la misma opacidad pueden terminar en el orden equivocado tras un salto largo. La barra de etapas la calcula una sola función.
- El primer panel de Servicios entra como tarjeta y se abre hasta los bordes. El recorte y la escala del contenido van en la misma línea de tiempo para no partir texto.
- Entre paneles de Servicios hay un reposo: el margen de 35svh. `pageTop` lo cuenta; quien sume alturas de hermanos a mano se queda corto.
- `.seam` une dos fondos con un degradado en el margen (`data-seam`: la cabecera se vuelve transparente encima). `.veil` disuelve lo que sale por arriba de un panel.

- El contenido parte visible y la animación se añade. Así la página se lee aunque el código no llegue.
- Lenis es solo para escritorio con puntero fino. En táctil, el desplazamiento nativo responde mejor.
- El muro de proyectos no usa GSAP: `position: sticky`, transiciones CSS y `use-scroll-turn.ts`. Cuando coloca la página avisa con `pagejump` para que el salto lo dé Lenis.
- Los enlaces entre secciones usan `passage.ts`, no el desplazamiento suave: coloca la sección y enfoca su `h2`, que lleva `tabIndex={-1}`. Antes avisa con `pagehalt` para que Lenis suelte la inercia.
- Al enfocar con el teclado algo del muro, `hold` lleva la página a la parada de su proyecto. Sin eso, el navegador la desplaza a otra y el enlace enfocado desaparece.
- `data-quiet` marca una escena fija a pantalla completa: la cabecera no vuelve hasta que termina.
- El cambio entre la portada y un artículo es una transición de documentos (`transitions/`). Esos enlaces son `<a>`, no `Link`.
- ScrollTrigger lee la posición en cada fotograma y fuerza el recálculo de todo estilo pendiente. Por eso las animaciones CSS infinitas se pausan fuera de pantalla (`data-away` en el hero) y la cabecera guarda sus medidas y escribe solo cuando algo cambia.
- Todo se crea dentro de `gsap.matchMedia` y se revierte al salir.

Referencia en local, a 1440 × 900 con la CPU cuatro veces más lenta: unos 18 ms de media por sección, p95 de 19 a 34 ms, CLS 0. Volver a medir tras cambiar algo de esta zona.
