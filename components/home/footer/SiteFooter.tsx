import type { Lang } from "@/lib/detect-lang";
import { SITE_NAME, SOCIAL_PROFILES } from "@/lib/site";
import { messages } from "@/lib/translations";
import { FooterLink } from "./FooterLink";
import styles from "./footer.module.css";
import light from "./light.module.css";
import { Name } from "./name/Name";
import { SocialLinks } from "./social/SocialLinks";
import { TopLink } from "./TopLink";

/* El cierre de la página. En la portada los enlaces son anclas y conservan la
   dirección. Desde otra página llevan a la portada en el mismo idioma. */
export function SiteFooter({ lang, here = false }: { lang: Lang; here?: boolean }) {
  const { label, top, social, ...sections } = messages[lang].footer;
  const home = here ? "" : `/?lang=${lang}`;
  const links = [
    { href: here ? "#top" : home, name: sections.home },
    { href: `${home}#projects`, name: sections.projects },
    { href: `${home}#faq`, name: sections.faq },
    { href: `${home}#contact`, name: sections.contact },
  ];

  return (
    <footer data-footer="" className={`${styles.footer} ${light.studio}`}>
      <div className={styles.inner}>
        <Name />
        <p className={styles.rights}>© {new Date().getFullYear()} {SITE_NAME}</p>
        <SocialLinks profiles={SOCIAL_PROFILES} text={social} className={styles.social} />
        <nav aria-label={label} className={styles.nav}>
          <ul>
            {links.map(({ href, name }) => <li key={href}><FooterLink href={href}>{name}</FooterLink></li>)}
          </ul>
        </nav>
        <TopLink label={top} className={styles.top} />
      </div>
    </footer>
  );
}
