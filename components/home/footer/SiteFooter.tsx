import type { Lang } from "@/lib/detect-lang";
import { SITE_NAME, SOCIAL_PROFILES } from "@/lib/site";
import { messages } from "@/lib/translations";
import { FooterLink } from "./FooterLink";
import { LangLink } from "../LangLink";
import link from "./link.module.css";
import styles from "./footer.module.css";
import light from "./light.module.css";
import { Name } from "./name/Name";
import { SocialLinks } from "./social/SocialLinks";
import { TopLink } from "./TopLink";

/* El cierre de la página. En la portada los enlaces son anclas y conservan la
   dirección. Desde otra página llevan a la portada en el mismo idioma. */
export function SiteFooter({ lang, here = false }: { lang: Lang; here?: boolean }) {
  const { footer: { label, top, social, privacy }, nav, language } = messages[lang];
  const home = here ? "" : `/?lang=${lang}`;

  return (
    <footer data-footer="" data-ground="" className={here ? `${styles.footer} ${styles.joined} ${light.studio}` : styles.footer}>
      <div className={styles.inner}>
        <Name />
        <p className={styles.rights}>© {new Date().getFullYear()} {SITE_NAME}</p>
        <SocialLinks profiles={SOCIAL_PROFILES} text={social} className={styles.social} />
        <nav aria-label={label} className={styles.nav}>
          <ul>
            {nav.links.map(({ id, label }) => <li key={id}><FooterLink href={`${home}#${id}`}>{label}</FooterLink></li>)}
            <li><FooterLink href={`/privacy?lang=${lang}`}>{privacy}</FooterLink></li>
            <li><LangLink language={language} className={link.link}><span>{language.name}</span></LangLink></li>
          </ul>
        </nav>
        <TopLink label={top} className={styles.top} />
      </div>
    </footer>
  );
}
