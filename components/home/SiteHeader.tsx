import Image from "next/image";
import Link from "next/link";
import { LangLink } from "./LangLink";
import { Navigation } from "./Navigation";
import { SkipLink } from "./SkipLink";
import { ThemeSwitch } from "./ThemeSwitch";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";

/* El idioma lo decide el navegador; el enlace ofrece el otro. */
export function SiteHeader({ messages: { nav, theme, language }, query }: { messages: Pick<Messages, "nav" | "theme" | "language">; query: string }) {
  return (
    <>
      <SkipLink>{nav.skip}</SkipLink>
      <header className={`home-hero ${styles.header} ${styles.opening}`}>
        <div className={styles.headerInner}>
          <Link href={`/${query}`} prefetch={false} aria-label={nav.home} className={styles.logoLink}>
            <Image
              src="/images/logos/logo_transparent_background.png"
              width={3400}
              height={1171}
              sizes="(width >= 100rem) 11rem, 8.375rem"
              loading="eager"
              alt=""
              className={styles.logo}
            />
          </Link>

          <div className={styles.tools}>
            <LangLink language={language} className={styles.lang}>{language.to.toUpperCase()}<span className="sr-only">, {language.name}</span></LangLink>
            <ThemeSwitch text={theme} />
            <Navigation nav={nav} query={query} />
          </div>
        </div>
      </header>
    </>
  );
}
