import type { ContactMessages } from "./types";

export const es: ContactMessages = {
  title: "Hablemos de",
  titleRest: "tu proyecto.",
  lead: "Cuéntanos qué quieres construir o\u00a0qué problema te gustaría resolver.",
  direct: "Escríbenos directamente",
  copy: "Copiar correo",
  copied: "Copiado",
  kind: "¿Quién nos escribe?",
  kinds: { company: "Empresa", venture: "Emprendimiento", independent: "Independiente" },
  fields: {
    name: { label: "Nombre", placeholder: "¿Cómo te llamas?" },
    company: { label: "Empresa", placeholder: "¿Cómo se llama?" },
    email: { label: "Correo electrónico", placeholder: "nombre@correo.com" },
    message: { label: "¿Qué servicio te interesa?", placeholder: "¿Qué quieres construir?" },
  },
  errors: {
    kind: "Elige una opción.",
    name: "Indícanos tu nombre.",
    company: "Indícanos su nombre.",
    email: "Revisa tu correo electrónico.",
    message: "Cuéntanos qué servicio te interesa.",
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
