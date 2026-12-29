import type { Lang } from "./detect-lang";
import type { ThemeChoice } from "./theme";
import { landing, type LandingMessages } from "./landing";

export type Messages = {
  nav: { skip: string; home: string; label: string; menu: string; links: readonly { id: string; label: string }[] };
  /* El otro idioma, con su propio nombre. */
  language: { to: Lang; name: string };
  invite: Record<"services" | "projects", { text: string; action: string }>;
  theme: Record<ThemeChoice | "label", string>;
  meta: { title: string; description: string; socialAlt: string };
  hero: { headline: [string, string]; headlineRest: string; lead: string; cta: string };
} & LandingMessages;

/* El servidor selecciona un único idioma por petición. */
export const messages: Record<Lang, Messages> = {
  en: {
    nav: {
      skip: "Skip to content",
      home: "Mindware Labs, home",
      label: "Main",
      menu: "Menu",
      links: [
        { id: "services", label: "Services" },
        { id: "process", label: "Process" },
        { id: "projects", label: "Projects" },
        { id: "studio", label: "Studio" },
        { id: "contact", label: "Contact" },
      ],
    },
    language: { to: "es", name: "Español" },
    invite: {
      services: { text: "Does one of these problems sound familiar?", action: "Tell us about yours" },
      projects: { text: "Do you need a system for your company?", action: "Let's discuss your project" },
    },
    theme: { label: "Theme", light: "Light", dark: "Dark", system: "System" },
    meta: {
      title: "Mindware Labs — Software Engineering Studio",
      socialAlt: "A brain made of violet particles floats above the Mindware Labs logo on a white and lavender background.",
      description:
        "Mindware Labs is a software engineering studio based in Latin America. We engineer software end to end: web and mobile products, API and systems integrations, workflow automation, cloud platforms, and AI and data solutions. From the first call, you talk to a founder.",
    },
    hero: {
      headline: ["Software", "engineering."],
      headlineRest: "End to end.",
      lead: "We design and build the software your business runs on: web\u00A0and\u00A0mobile products, integrations, automation, cloud, data and\u00A0AI.",
      cta: "Let's discuss your project",
    },
    ...landing.en,
  },
  es: {
    nav: {
      skip: "Saltar al contenido",
      home: "Mindware Labs, inicio",
      label: "Principal",
      menu: "Menú",
      links: [
        { id: "services", label: "Servicios" },
        { id: "process", label: "Proceso" },
        { id: "projects", label: "Proyectos" },
        { id: "studio", label: "Estudio" },
        { id: "contact", label: "Contacto" },
      ],
    },
    language: { to: "en", name: "English" },
    invite: {
      services: { text: "¿Reconoces alguno de estos problemas?", action: "Cuéntanos el tuyo" },
      projects: { text: "¿Necesitas un sistema para tu empresa?", action: "Hablemos de tu proyecto" },
    },
    theme: { label: "Tema", light: "Claro", dark: "Oscuro", system: "Sistema" },
    meta: {
      title: "Mindware Labs — Estudio de ingeniería de software",
      socialAlt: "Un cerebro de partículas violetas flota sobre el logo de Mindware Labs en un fondo blanco y lavanda.",
      description:
        "Mindware Labs es un estudio de ingeniería de software con base en Latinoamérica. Hacemos ingeniería de software de principio a fin: productos web y móviles, integraciones de APIs y sistemas, automatización de procesos, plataformas en la nube y soluciones de IA y datos. Desde la primera llamada, hablas con un fundador.",
    },
    hero: {
      headline: ["Ingeniería", "de software."],
      headlineRest: "De principio a fin.",
      lead: "Diseñamos y construimos el software con el que opera tu\u00A0empresa: productos\u00A0web\u00A0y\u00A0móviles, integraciones, automatización, nube, datos e\u00A0IA.",
      cta: "Hablemos de tu proyecto",
    },
    ...landing.es,
  },
};
