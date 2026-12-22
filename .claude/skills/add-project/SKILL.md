---
name: add-project
description: Añade un caso a la sección Proyectos de la web de Mindware Labs, con textos en dos idiomas, pantallas anónimas, esquema y página propia. Usar cuando se pida publicar, añadir o sustituir un proyecto o caso.
---

# Añadir un proyecto

El caso debe ser cierto y anónimo. Las afirmaciones salen de leer el código actual del sistema, no de su documentación, que suele estar atrasada.

1. **Hechos.** Localizar en el repositorio del cliente las funciones que se van a contar. Trabajar en solo lectura. Si algo no aparece en el código, preguntarlo o dejarlo fuera.
2. **Pantallas.** Levantar una copia fuera del repositorio del cliente, con datos inventados y sin conexión a sus servicios. Cambiar nombre, logo y color de marca. Capturar a 1440 × 900 con densidad 2 y, si la versión móvil está bien resuelta, a 390 × 844 con densidad 3.
3. **Anonimato.** Revisar cada captura ampliada: menús, columnas, dominios, correos y proveedores. Recortar o sustituir lo que identifique al cliente o a su sector.
4. **Archivos.** Guardar en WebP con calidad 88 y hasta 2200 px de ancho en `public/media/projects/screens/<slug>-1.webp`, `-2` y `-m`. Registrarlos en `lib/project-screens.ts`.
5. **Textos.** Añadir el `slug` a `PROJECT_SLUGS` y el contenido en ambos idiomas en `lib/projects.ts`, con el texto alternativo de las pantallas y las etiquetas del esquema.
6. **Esquema y encuadre.** Dibujar el mecanismo en `ProjectDiagram.tsx` y darle fondo y composición propios en `gallery.module.css`, distintos de sus vecinos.
7. **Redes.** Añadir `public/media/projects/<slug>.jpg`, de 1920 × 1440.
8. **Pruebas.** Sumar el `slug` a `tests/projects.test.mjs`.

Al terminar, indicar qué se cambió en las pantallas y recordar que su publicación depende de la aprobación del cliente.
