"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { LanguageSwitcher } from "@/components/home/LanguageSwitcher";
import { MobileNavigation } from "@/components/home/MobileNavigation";
import { NAV_SECTIONS, type NavSection } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* La cabecera comparte el fondo del hero y reserva la acción de contacto
   para el contenido principal. */
export function SiteHeader({ sections = NAV_SECTIONS }: { sections?: readonly NavSection[] }) {
  const { t } = useLang();
  const hasNav = sections.length > 0;

  return (
    <header className={cn("home-hero", styles.header)}>
      <div className={styles.headerInner}>
        <Link href="/" prefetch={false} aria-label={t.nav.home} className={styles.logoLink}>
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

        <div className={cn(styles.headerEnd, hasNav && styles.headerEndWithNav)}>
          {hasNav ? (
            <nav aria-label={t.nav.label} className={styles.desktopNav}>
              <ul>
                {sections.map((section) => (
                  <li key={section}>
                    <a href={`#${section}`} className={cn(styles.navLink, "text-label")}>
                      {t.nav.sections[section]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <LanguageSwitcher className={styles.langSwitcher} />
          {hasNav ? <MobileNavigation sections={sections} /> : null}
        </div>
      </div>
    </header>
  );
}
