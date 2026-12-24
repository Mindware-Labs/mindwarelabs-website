import type { ContactMessages } from "./types";

export const es: ContactMessages = {
  title: "Hablemos de",
  titleRest: "tu proyecto.",
  lead: "Cuéntanos qué quieres construir o\u00a0qué problema te gustaría resolver.",
  direct: "Escríbenos directamente",
  copy: "Copiar correo",
  copied: "Copiado",
  fields: {
    name: { label: "Nombre", placeholder: "¿Cómo te llamas?" },
    email: { label: "Correo electrónico", placeholder: "nombre@empresa.com" },
    company: { label: "Empresa", placeholder: "Nombre de tu empresa" },
    message: { label: "Tu proyecto", placeholder: "¿Qué tienes en mente?" },
  },
  optional: "Opcional",
  errors: {
    name: "Indícanos tu nombre.",
    email: "Revisa tu correo electrónico.",
    message: "Cuéntanos un poco sobre tu proyecto.",
  },
  send: "Enviar mi mensaje",
  sending: "Enviando…",
  retry: "Reintentar envío",
  failed: "No pudimos enviar\u00a0tu\u00a0mensaje. Inténtalo de nuevo.",
  thanks: "Gracias, {name}.",
  demo: {
    notice: "Demostración. No\u00a0se\u00a0envían ni se guardan datos.",
    done: "Conexión completada.",
    detail: "El formulario funciona correctamente. Esta demostración no envía ni almacena datos.",
  },
  live: {
    done: "Ya estamos conectados.",
    detail: "Recibimos tu mensaje. Nos pondremos en contacto contigo a través de tu correo electrónico.",
  },
  again: "Enviar otro mensaje",
};
