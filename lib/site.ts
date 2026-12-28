import type { SocialProfile } from "./social";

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

/* Origen de las imágenes para redes. En una vista previa, la tarjeta debe
   existir antes de publicar en el dominio de la marca. */
export const SOCIAL_URL = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : SITE_URL;

/* Longitudes máximas del formulario, en caracteres. */
export const CONTACT_LIMITS = { kind: 20, name: 80, company: 120, email: 254, message: 4000 } as const;
