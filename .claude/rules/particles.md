---
paths:
  - "components/matter/**"
  - "components/home/brain/**"
  - "public/media/hero/**"
  - "public/media/matter/**"
---

# Partículas

Un solo lienzo fijo dibuja una nube que cambia de forma. Cada sección reserva un recuadro con `data-matter="<forma>"` y `stage.ts` interpola entre recuadros vecinos. `data-matter=""` es un descanso: la nube se disuelve y el bucle se detiene.

- `worker.ts` calcula geometría, formas e impulsos. En el hilo principal bloqueaban la carga unos 700 ms.
- El orden de capas es: fondo de sección en z −1, lienzo en 0, texto en 1, cabecera en 10. Un fondo opaco por encima de −1 tapa la nube.
- En columna, la nube se deshace en un recuadro y aparece en el siguiente para no cruzar el texto. `data-live` marca el recuadro ocupado; los demás muestran su imagen fija.
- `shapes.ts` coloca el grano en trama y descarta lo que la cámara no ve. El azar, a este tamaño, se funde en ruido y la figura parece desenfocada.
- `data-night` admite hasta dos franjas oscuras a la vez en pantalla. El grano cambia de tinta en su borde.
- `uDark` pone toda la nube en modo luz con el tema oscuro. Las imágenes fijas de tinta usan `--ink-filter`.
- La cinta (`wave`) se ondula en el shader y no tiene imagen fija: es puro acompañamiento.
- `Still` y `brain-poster` cubren la falta de WebGL o JavaScript. Son capturas de la escena: si cambia una forma, la pose o la luz, hay que repetirlas.
- El póster original es `brain-poster.webp`, de 1280 × 1280 con transparencia. Las versiones AVIF salen de él con calidad 70 y croma 4:4:4.
- `brain-depth.webp` guarda cuatro planos de profundidad, de atrás hacia delante, con cortes en el eje Z de vista en −3,5, −3,22 y −3. Se regenera si cambia la geometría o su proyección.
