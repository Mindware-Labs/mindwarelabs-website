/* Cada red necesita su dibujo en `components/home/footer/social/glyphs.tsx`. */
export type Network = "instagram" | "linkedin";
export type SocialProfile = { network: Network; name: string; url: string };
export type ShownProfile = Omit<SocialProfile, "url"> & { url: string | null };

/* Sirve una dirección segura que lleve a un perfil. La página de inicio de la
   red no lo es. */
export function isProfile(url: string) {
  if (!URL.canParse(url)) return false;
  const { protocol, pathname } = new URL(url);
  return protocol === "https:" && pathname.length > 1;
}

/* Lo que enseña el pie, en el mismo orden. Las redes sin dirección se quedan
   sin enlace si `pending` pide verlas y, si no, desaparecen. */
export function shownProfiles(profiles: readonly SocialProfile[], pending: boolean): ShownProfile[] {
  return profiles
    .map(({ url, ...profile }) => ({ ...profile, url: isProfile(url) ? url : null }))
    .filter(({ url }) => pending || url);
}
