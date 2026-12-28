# Mindware Labs · portada

La propuesta contiene la portada, en `src/components/Home.astro`, y un artículo por proyecto, en `src/pages/[lang]/proyectos/[slug].astro`. [DESIGN.md](DESIGN.md) reúne el alcance, el sistema visual, el comportamiento esperado, la instalación y las pruebas.

## Criterios de implementación

1. Mantener un único `h1`, el fondo de estudio claro, el logo original y una acción sólida en amatista. El menú y el pie enlazan las cuatro secciones de `src/lib/sections.ts`. El botón del hero lleva a la sección de contacto, cuyo formulario se envía desde `src/lib/contact/submit.ts` a `server/contact/`, que manda los correos con Resend.
2. Resolver el idioma en el servidor, con `server/negotiate.ts`. Mantener los textos en `src/lib/translations.ts`, `src/lib/projects/`, `src/lib/faq/` y `src/lib/contact/` y revisar `/?lang=es` y `/?lang=en` con igual prioridad. Usar solo datos verificados.
3. Usar Geist en la interfaz y Newsreader Italic en la segunda frase de los títulos y en la que abre un artículo o una respuesta. Reservar Space Mono para datos y código. Centralizar los colores y medidas comunes en `src/styles/globals.css`. Documentar los cambios de diseño en `DESIGN.md`.
4. Componer la página con componentes `.astro`, sin React ni otra biblioteca en el navegador. Limitar el código de cliente a navegación, botón, cerebro, muro de proyectos, preguntas frecuentes, contacto y pie de página. Mantener la carga diferida de las escenas WebGL y la alternativa estática. Reutilizar `src/components/ui/` para los controles principales y los iconos.
5. Conservar contraste WCAG AA, foco visible, controles de al menos 44 × 44 px y compatibilidad con movimiento reducido. Probar teclado, ratón, móvil vertical y horizontal. No introducir degradados de texto, etiquetas decorativas ni cifras sin verificar.
6. Ejecutar `npm run lint`, `npm run check`, `npm run build` y `npm test` antes de entregar. Si cambia el modelo, su pose o los shaders, revisar el póster y las máscaras contra la escena.
