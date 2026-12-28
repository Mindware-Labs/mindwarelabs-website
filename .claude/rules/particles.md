---
paths:
  - "components/matter/**"
  - "components/home/brain/**"
  - "components/home/faq/relief/**"
  - "components/home/contact/sculpture/**"
  - "components/home/footer/name/**"
  - "scripts/brain/**"
  - "public/media/hero/**"
  - "public/media/matter/**"
---

# Partículas

## Escenas propias

El cerebro del hero, el relieve de las preguntas, la escultura de contacto y el nombre del pie son WebGL2 sin biblioteca. Cada una se detiene cuando no se ve y espera quieta si nadie la toca.

- Todas toman las tintas de `brain/shaders/inks.ts`. `programOf` escribe `uDark` y cada escena se redibuja con `onThemeChange`. Sobre claro el grano es tinta y sobre oscuro, luz: `bare(tone)` invierte la cuenta.
- El cerebro y la nube comparten modelo, pose y recuadro. `HANDOFF`, en `scenes.ts`, fija el tramo en que la nube aparece detrás y el cerebro se retira.
- `brain-surface.bin` sale de `scripts/brain/build.mjs`. Los pósteres salen de `scripts/brain/assets.mjs` con una captura por tema.

## La nube

Un solo lienzo fijo dibuja una nube que cambia de forma. Cada sección reserva un recuadro con `data-matter="<forma>"` y `stage.ts` interpola entre recuadros vecinos. `data-matter=""` es un descanso: la nube se disuelve y el bucle se detiene.

- El lienzo usa la densidad real de la pantalla, hasta 2 y con un tope de píxeles. `warm()` sube geometría y formas a la GPU en reposo; si no, lo hace el primer desplazamiento y se nota.
- La calidad baja una sola vez, a 0,8, y se recupera al parar. Una bajada permanente deja las figuras borrosas.
- Las figuras se transforman solo en el tercio central del tramo entre recuadros. Con `data-relieved` el cerebro se detiene y no dibujan las dos escenas a la vez.
- `worker.ts` calcula geometría, formas e impulsos. En el hilo principal bloqueaban la carga unos 700 ms.
- El orden de capas es: fondo de sección en z −1, lienzo en 0, texto en 1, cabecera en 10. Un fondo opaco por encima de −1 tapa la nube.
- En columna, la nube se deshace en un recuadro y aparece en el siguiente para no cruzar el texto. `data-live` marca el recuadro ocupado; los demás muestran su imagen fija.
- `shapes.ts` coloca el grano en trama y descarta lo que la cámara no ve. El azar, a este tamaño, se funde en ruido y la figura parece desenfocada.
- `loose` y `discovery` son la misma conversación en dos posturas (`DESK`); las siluetas curvas usan `Slab`. El grano se reparte igual en ambas, así que vuelan enteras; el shader las reconoce por su índice (6 y 1). También invierte por índice el tono de Diseño y Entrega (2 y 4), dibujadas en tinta, con el tema oscuro. Cambiar el orden de `SHAPES` rompe todo eso y la cinta (5).
- `design` son dos láminas y un cursor (`join`). El margen que recorta el cursor es una pieza `plate`, que tapa pero no se dibuja. Gira menos que las demás: lo que queda tapado de frente no tiene grano y se vería el hueco.
- `data-night` admite hasta dos franjas oscuras a la vez en pantalla. El grano cambia de tinta en su borde. En la sala de Proceso manda `uRoom` y cambia a la vez en toda la ventana.
- `uDark` pone toda la nube en modo luz con el tema oscuro. Las imágenes fijas de tinta usan `--ink-filter`.
- La cinta (`wave`) se ondula en el shader y no tiene imagen fija: es puro acompañamiento.
- Las imágenes de `public/media/matter` llevan transparencia y un 8 % de margen (`scale` en `.still`): con un fondo pintado se ve un recuadro en el otro tema.
- `Still` y `brain-poster` cubren la falta de WebGL o JavaScript. Son capturas de la escena: si cambia una forma, la pose o la luz, hay que repetirlas.
- El póster original es `brain-poster.webp`, de 1280 × 1280 con transparencia. Las versiones AVIF, de 1280 y 960, salen de la misma captura. Las `brain-poster-dark` son las del tema oscuro.
- `brain-depth.webp` guarda cuatro planos de profundidad, de atrás hacia delante, con cortes en el eje Z de vista en −3,5, −3,22 y −3. Se regenera si cambia la geometría o su proyección.
