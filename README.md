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

| Archivo | Qué contiene |
|---|---|
| [DESIGN.md](DESIGN.md) | Sistema de diseño: color, tipografía, espaciado, rejilla, forma, componentes y reglas. Define la base común del sitio. |
| [PRODUCT.md](PRODUCT.md) | Público, propósito, posicionamiento, voz y qué datos están verificados. |
| [AGENTS.md](AGENTS.md) | Reglas obligatorias para quien trabaje en el código, personas o agentes. `CLAUDE.md` importa estas pautas y las guías de diseño y producto. |

Los tokens de diseño están en `app/globals.css`. Con `npm run dev`, la ruta `/design-system` muestra el sistema completo en claro y en oscuro; en producción responde 404.

## Estructura

- `app/`: rutas, layout, SEO (`sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`) y tokens (`globals.css`).
- `components/home/`: cabecera y hero de la página principal: `SiteHeader`, `LanguageSwitcher`, `MobileNavigation`, `Hero`, `HeroContent`, `HeroPlaceholder` (temporal) y sus estilos locales en `hero.module.css`.
- `public/images/logos/logo_transparent_background.png` es el logo morado de la cabecera sobre blanco. (La losa 3D anterior fue descartada y `public/media/hero/` fue eliminado.)
- `components/ui/`: componentes base (shadcn) alineados con DESIGN.md.
- `components/`: proveedores de idioma (`LangProvider`) y movimiento (`MotionProvider`); `ChatbotWidget`, pendiente de rediseño.
- `lib/translations.ts`: todo el copy en inglés y español. `lib/detect-lang.ts`: elige el idioma por la URL (`?lang=es` o `?lang=en`, solo para esa visita), la cookie `mwl-lang` y `Accept-Language`, en ese orden. El selector ES/EN de la cabecera escribe la cookie.
- `lib/site.ts`: correo corporativo para metadatos (`CONTACT_EMAIL`) y secciones de la navegación (`NAV_SECTIONS`, vacía hasta que existan).
- `proxy.ts`: lee `?lang` y lo pasa al layout en una cabecera interna de la petición. Se mantiene mientras se usen los enlaces de prueba con `?lang`.
- `.claude/skills/`: skills de diseño de terceros instaladas para este proyecto (registradas en `skills-lock.json`).
