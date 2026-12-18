# Mindware Labs · sitio web

Sitio de [Mindware Labs](https://mindwarelabs.net), estudio de ingeniería de software. Bilingüe (inglés y español, con la misma prioridad).

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

Next.js 16 (App Router), React 19, Tailwind CSS v4 y componentes shadcn en `components/ui`. Esta versión de Next.js trae cambios incompatibles con versiones anteriores: consulta `node_modules/next/dist/docs/` antes de escribir código (ver [AGENTS.md](AGENTS.md)).

## Documentos de referencia

Para rediseñar la cabecera y el hero de `/`, empezar por [HERO-DIRECTION.md](HERO-DIRECTION.md). Los valores actuales de la interfaz son el punto de partida. La guía del hero recoge los ajustes locales autorizados sobre el sistema general.

| Archivo | Qué contiene |
|---|---|
| [DESIGN.md](DESIGN.md) | Sistema de diseño: color, tipografía, espaciado, rejilla, forma, componentes y reglas. Define la base común del sitio. |
| [PRODUCT.md](PRODUCT.md) | Público, propósito, posicionamiento, voz y qué datos están verificados. |
| [AGENTS.md](AGENTS.md) | Reglas obligatorias para quien trabaje en el código, personas o agentes. `CLAUDE.md` importa estas pautas y las guías de diseño, producto y portada. |
| [HERO-DIRECTION.md](HERO-DIRECTION.md) | Dirección artística, alcance, prioridades y pruebas del rediseño de portada. |
| [PROMPTS.md](PROMPTS.md) | Referencias técnicas para imágenes, componentes y producción de la losa. |

Los tokens de diseño están en `app/globals.css`. Con `npm run dev`, la ruta `/design-system` muestra el sistema completo en claro y en oscuro; en producción responde 404.

## Estructura

- `app/`: rutas, layout, SEO (`sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`) y tokens (`globals.css`).
- `components/home/`: cabecera y hero de la página principal.
- `components/ui/`: componentes base (shadcn) alineados con DESIGN.md.
- `components/`: proveedores de idioma (`LangProvider`) y movimiento (`MotionProvider`); `ChatbotWidget`, pendiente de rediseño.
- `lib/translations.ts`: todo el copy en inglés y español. `lib/detect-lang.ts`: elige el idioma por la URL (`?lang=es` o `?lang=en`, provisional), la cookie y `Accept-Language`, en ese orden.
- `proxy.ts`: lee `?lang` y lo pasa al layout en una cabecera interna de la petición (provisional).
- `.claude/skills/`: skills de diseño de terceros instaladas para este proyecto (registradas en `skills-lock.json`).
