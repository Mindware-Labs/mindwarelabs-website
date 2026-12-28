import type { SocialProfile } from "./social.ts";

export const SITE_URL = "https://mindwarelabs.net";
export const SITE_NAME = "Mindware Labs";
export const CONTACT_EMAIL = "labsmindware@gmail.com";

/* Redes del pie, en el orden en que se ven. Al escribir en `url` la dirección
   completa del perfil, con https, el icono pasa a ser un enlace. Mientras esté
   vacía solo se ve en desarrollo, sin enlace, y no se publica. */
export const SOCIAL_PROFILES: readonly SocialProfile[] = [
  { network: "instagram", name: "Instagram", url: "https://www.instagram.com/labsmindware/" },
  { network: "linkedin", name: "LinkedIn", url: "https://www.linkedin.com/company/mindwarelabs/posts/" },
];

/* Origen de las imágenes para redes. En una vista previa pública, la tarjeta debe
   existir antes de publicar en el dominio de la marca: se indica al compilar con
   `SOCIAL_URL=https://…`. En las vistas previas de Vercel se toma la suya. */
const preview = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL;
export const SOCIAL_URL = process.env.SOCIAL_URL ?? (preview ? `https://${preview}` : SITE_URL);
