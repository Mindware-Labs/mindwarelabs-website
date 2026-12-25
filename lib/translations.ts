import type { Lang } from "./detect-lang";
import { type ProjectsMessages, projectsMessages } from "./projects";

/* `on` precede al nombre de la red. */
export type SocialMessages = { label: string; on: string; newTab: string };

export type Messages = {
  nav: { home: string; label: string; menu: string; options: readonly string[] };
  meta: { title: string; description: string; socialAlt: string };
  hero: { headline: [string, string]; headlineRest: string; lead: string; cta: string };
  projects: ProjectsMessages;
  footer: { label: string; home: string; projects: string; faq: string; contact: string; top: string; social: SocialMessages };
};

/* El servidor selecciona un único idioma por petición. */
export const messages: Record<Lang, Messages> = {
  en: {
    nav: {
      home: "Mindware Labs, home",
      label: "Main",
      menu: "Menu",
      options: ["Option 1", "Option 2", "Option 3", "Option 4"],
    },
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
    projects: projectsMessages.en,
    footer: {
      label: "Footer",
      home: "Home",
      projects: "Projects",
      faq: "Common questions",
      contact: "Contact",
      top: "Back to top",
      social: { label: "Social media", on: "Mindware Labs on", newTab: projectsMessages.en.newTab },
    },
  },
  es: {
    nav: {
      home: "Mindware Labs, inicio",
      label: "Principal",
      menu: "Menú",
      options: ["Opción 1", "Opción 2", "Opción 3", "Opción 4"],
    },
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
    projects: projectsMessages.es,
    footer: {
      label: "Pie de página",
      home: "Inicio",
      projects: "Proyectos",
      faq: "Preguntas frecuentes",
      contact: "Contacto",
      top: "Volver al principio",
      social: { label: "Redes sociales", on: "Mindware Labs en", newTab: projectsMessages.es.newTab },
    },
  },
};
