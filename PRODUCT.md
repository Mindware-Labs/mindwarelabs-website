# Product

<!-- impeccable:product-schema 1 -->

El producto define la audiencia, el mensaje y las afirmaciones verificables. El sistema general vive en [DESIGN.md](DESIGN.md).

## Platform

web

## Users

Quien decide la compra de software en una empresa —dueños, gerentes de operaciones, responsables de tecnología— que necesita ingeniería de software (un producto, una integración, una plataforma en la nube, datos o IA) y está evaluando proveedores. Llega desde un enlace, una recomendación o una búsqueda, normalmente en horario laboral, en portátil o en el móvil entre reuniones.

El sitio habla por igual a empresas de Estados Unidos en inglés y de República Dominicana y Latinoamérica en español. Ambos idiomas tienen la misma prioridad.

El rediseño incluye un selector ES/EN accesible. La selección manual guarda la preferencia y actualiza el idioma del documento. Conservar el mecanismo de prueba por URL mientras se necesite. En la carga inicial, un valor válido de `?lang=es` o `?lang=en` tiene prioridad para esa visita y por sí solo no escribe la cookie. En su ausencia se usa la preferencia guardada y, después, el idioma del navegador. Al cambiar de idioma manualmente, evitar que un parámetro anterior revierta la elección.

## Product Purpose

Presentar a Mindware Labs, un estudio de ingeniería de software, y convertir el interés en una llamada de descubrimiento. El éxito es que la persona entienda qué construye el estudio, crea que puede hacerlo para su operación y agende la llamada.

## Positioning

Ingeniería de software y todo lo que la rodea (producto, integraciones, cloud, datos e IA), de principio a fin. El sitio deja de presentarse como "software a la medida": el desarrollo a medida es uno de los seis servicios, no el posicionamiento (decisión del equipo, 2026-12-17). La llamada de descubrimiento la atiende directamente un fundador, no un vendedor. Estudio latinoamericano, bilingüe, que trabaja con clientes de Estados Unidos y de la región.

## Operating Context

La persona compara el sitio con otras agencias y estudios, a menudo en pestañas vecinas, y lo comparte con otras personas de su empresa. Decide con poca información técnica: necesita entender el proceso y ver pruebas antes de comprometer una llamada.

## Capabilities and Constraints

- Servicios (copy en `lib/translations.ts`): desarrollo de software a medida, productos web y móviles, integración de APIs y sistemas, automatización de procesos, ingeniería cloud y plataformas, soluciones de IA y datos.
- Proceso de cuatro pasos: descubrimiento, diseño, desarrollo, entrega.
- Contacto. El objetivo comercial sigue siendo concertar una primera llamada y el correo corporativo registrado es `labsmindware@gmail.com` (usado en metadatos estructurados). En la etapa actual de desarrollo visual del hero, el botón principal es provisional sin acción de contacto y no muestra información de correo ni del fundador; la experiencia definitiva de contacto se implementará posteriormente.
- Stack existente: Next.js 16 (App Router), React 19, Tailwind CSS v4, componentes shadcn en `components/ui`.
- Bilingüe EN/ES con un solo diccionario (`lib/translations.ts`); todo texto visible sale de ahí.
- Hay un asistente de chat externo (Nexus) embebido como iframe en `components/ChatbotWidget.tsx`, hoy sin montar en la página.
- Dominio: `mindwarelabs.net`.

## Brand Commitments

- Nombre: "Mindware Labs", dos palabras con M y L mayúsculas, sin sufijo legal. Descriptor: estudio de ingeniería de software; en inglés, "software engineering studio" (decisión del equipo, 2026-12-17).
- Logo: archivos en `public/images/logos/`. Solo en morado, blanco o negro; sin recolorear, estirar ni recortar.
- Paleta oficial de marca: morados PURPLE `#522566`, AMETHYST `#7A3A8E`, ORCHID `#AD74C3`, LAVENDER `#EADFF0`, MIST `#F8EDFB`, con los neutros INK `#1E1B22` y SLATE `#5B5563`. El sistema general utiliza tinta y morado. La cabecera y el hero tienen una base blanca, texto en grafito violáceo, una única acción morada (provisional) y un espacio reservado para el futuro elemento visual (la losa de cerámica blanca fue descartada).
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
4. Una única acción sólida de contacto por vista, fácil de encontrar y coherente con su destino. Usar el morado de marca.

## Accessibility & Inclusion

WCAG 2.2 AA como mínimo: contraste AA en todo texto y control, foco visible con teclado, y `prefers-reduced-motion` respetado en toda animación.
