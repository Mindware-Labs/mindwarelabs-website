import Image from "next/image";
import Link from "next/link";
import { Navigation } from "./Navigation";
import { ThemeSwitch } from "./ThemeSwitch";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";

/* El idioma lo decide el navegador, así que no
   hay selector de idioma: a la derecha van la navegación y el tema. */
export function SiteHeader({ nav, theme, query }: { nav: Messages["nav"]; theme: Messages["theme"]; query: string }) {
  return (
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
          <ThemeSwitch text={theme} />
          <Navigation nav={nav} query={query} />
        </div>
      </div>
    </header>
  );
}
