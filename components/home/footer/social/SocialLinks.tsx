import { type SocialProfile, shownProfiles } from "@/lib/social";
import type { SocialMessages } from "@/lib/translations";
import { Glyph } from "./glyphs";
import styles from "./social.module.css";

type Props = { profiles: readonly SocialProfile[]; text: SocialMessages; className: string };

/* Las redes, en el orden de `SOCIAL_PROFILES`. Una red sin dirección solo se ve en
   desarrollo, para revisar el diseño, y no se puede pulsar ni enfocar. */
export function SocialLinks({ profiles, text, className }: Props) {
  const shown = shownProfiles(profiles, process.env.NODE_ENV !== "production");
  if (!shown.length) return null;

  return (
    <ul aria-label={text.label} className={`${styles.social} ${className}`}>
      {shown.map(({ network, name, url }) => (
        <li key={network}>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer" title={name} aria-label={`${text.on} ${name} (${text.newTab})`} className={styles.mark}>
              <Glyph network={network} />
            </a>
          ) : (
            <span role="img" aria-label={name} data-pending="" className={styles.mark}><Glyph network={network} /></span>
          )}
        </li>
      ))}
    </ul>
  );
}
