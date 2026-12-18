# Product

<!-- impeccable:product-schema 1 -->

Verdad de producto del sitio de Mindware Labs. Lo visual vive en [DESIGN.md](DESIGN.md); aquí solo va lo que el diseño debe respetar.

## Platform

web

## Users

Quien decide la compra de software en una empresa —dueños, gerentes de operaciones, responsables de tecnología— que necesita ingeniería de software (un producto, una integración, una plataforma en la nube, datos o IA) y está evaluando proveedores. Llega desde un enlace, una recomendación o una búsqueda, normalmente en horario laboral, en portátil o en el móvil entre reuniones.

El sitio habla por igual a empresas de Estados Unidos (en inglés) y de República Dominicana y Latinoamérica (en español). Ningún idioma tiene prioridad: el idioma inicial lo decide la cookie de preferencia y, si no existe, el navegador (confirmado con el equipo, 2026-12-17).

En esta versión la URL va primero y no hay botón de idioma: `?lang=es` o `?lang=en` decide el idioma de esa carga y no escribe la cookie. Si el parámetro falta o no es válido, se aplica la cookie y después el navegador. Es provisional: la app final tendrá su propio selector de idioma y este mecanismo se retirará (decisión del equipo, 2026-12-17).

## Product Purpose

Presentar a Mindware Labs, un estudio de ingeniería de software, y convertir el interés en una llamada de descubrimiento. El éxito es que la persona entienda qué construye el estudio, crea que puede hacerlo para su operación y agende la llamada.

## Positioning

Ingeniería de software y todo lo que la rodea (producto, integraciones, cloud, datos e IA), de principio a fin. El sitio deja de presentarse como "software a la medida": el desarrollo a medida es uno de los seis servicios, no el posicionamiento (decisión del equipo, 2026-12-17). La llamada de descubrimiento la atiende directamente un fundador, no un vendedor. Estudio latinoamericano, bilingüe, que trabaja con clientes de Estados Unidos y de la región.

## Operating Context

La persona compara el sitio con otras agencias y estudios, a menudo en pestañas vecinas, y lo comparte con otras personas de su empresa. Decide con poca información técnica: necesita entender el proceso y ver pruebas antes de comprometer una llamada.

## Capabilities and Constraints

- Servicios (copy en `lib/translations.ts`): desarrollo de software a medida, productos web y móviles, integración de APIs y sistemas, automatización de procesos, ingeniería cloud y plataformas, soluciones de IA y datos.
- Proceso de cuatro pasos: descubrimiento, diseño, desarrollo, entrega.
- Acción principal: agendar la llamada de descubrimiento. Hoy el único destino real es el correo `labsmindware@gmail.com`; no hay URL de agenda todavía.
- Stack existente: Next.js 16 (App Router), React 19, Tailwind CSS v4, componentes shadcn en `components/ui`.
- Bilingüe EN/ES con un solo diccionario (`lib/translations.ts`); todo texto visible sale de ahí.
- Hay un asistente de chat externo (Nexus) embebido como iframe en `components/ChatbotWidget.tsx`, hoy sin montar en la página.
- Dominio: `mindwarelabs.net`.

## Brand Commitments

- Nombre: "Mindware Labs", dos palabras con M y L mayúsculas, sin sufijo legal. Descriptor: estudio de ingeniería de software; en inglés, "software engineering studio" (decisión del equipo, 2026-12-17).
- Logo: archivos en `public/images/logos/`. Solo en morado, blanco o negro; sin recolorear, estirar ni recortar.
- Paleta oficial de marca: morados PURPLE `#522566`, AMETHYST `#7A3A8E`, ORCHID `#AD74C3`, LAVENDER `#EADFF0`, MIST `#F8EDFB`, con los neutros INK `#1E1B22` y SLATE `#5B5563`. En la web la tinta toma el rol principal y el morado pasa a ser el color secundario: la acción de conversión (agendar la llamada, en morado sólido), botones secundarios, seleccionados, enlaces y foco; la cabecera y el hero de portada usan fondo morado noche liso y acción lima como excepción local (decisiones del equipo, 2026-12-17; detalle en DESIGN.md).
- Tipografía de la web: Space Grotesk para todo y Space Mono solo para datos, medidas y código (decisión del equipo, 2026-12-17; detalle en DESIGN.md › Typography).
- Voz: clara, directa, técnica pero humana; sin palabras de moda ni exageraciones.

## Evidence on Hand

- Foto del fundador: `public/images/team/sebastian_transparent_background.png`.
- Logos en todas sus variantes: `public/images/logos/`.
- **Sin verificar, no publicar como reales hasta confirmarlos:** las cifras de `trust.stats` ("50+ proyectos", "8+ industrias", "98% de satisfacción", "3× más rápido") y los tres casos de estudio de `projects.items` con sus métricas.
- No hay testimonios, logos de clientes ni nombres de clientes aprobados. En material de marketing no se muestran clientes reales sin su permiso.

## Product Principles

1. La prueba antes que la promesa: cada afirmación se respalda con algo que la persona pueda ver.
2. Claridad sobre impresión: si un detalle no ayuda a entender o a decidir, sobra.
3. Igual de bueno en inglés y en español: ningún texto se diseña para un solo idioma.
4. Una sola acción principal por pantalla, siempre fácil de encontrar. Cuando es agendar la llamada, va en lima en el hero y en morado en el resto del sitio y es la única acción sólida de la pantalla (DESIGN.md › Buttons).

## Accessibility & Inclusion

WCAG 2.2 AA como mínimo: contraste AA en todo texto y control, foco visible con teclado, y `prefers-reduced-motion` respetado en toda animación.
