/* Contacto del sitio. Hoy el único destino real para agendar la llamada de
   descubrimiento es el correo; no hay URL de agenda todavía (PRODUCT.md ›
   Capabilities and Constraints). */
export const CONTACT_EMAIL = "labsmindware@gmail.com";

export const mailtoHref = (subject: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
