export const SITE_URL = "https://mindwarelabs.net";
export const SITE_NAME = "Mindware Labs";
export const CONTACT_EMAIL = "labsmindware@gmail.com";

/* Origen de las imágenes para redes. En una vista previa, la tarjeta debe
   existir antes de publicar en el dominio de la marca. */
export const SOCIAL_URL = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : SITE_URL;
