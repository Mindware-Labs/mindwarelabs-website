"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import { DesktopNavigation } from "@/components/home/DesktopNavigation";
import { MobileNavigation } from "@/components/home/MobileNavigation";
import { NAV_SECTIONS, type NavSection } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* La cabecera comparte el fondo del hero y reserva la acción de contacto
   para el contenido principal. El idioma lo decide el navegador, así que no
   hay selector: a la derecha va la navegación. */
type SiteHeaderProps = {
  className?: string;
  sections?: readonly NavSection[];
  navigation?: ReactNode;
};

export function SiteHeader({ className, sections = NAV_SECTIONS, navigation }: SiteHeaderProps = {}) {
  const { t } = useLang();
  const hasNav = sections.length > 0;

  return (
    <header className={cn("home-hero", styles.header, className)}>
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

        {navigation ?? (hasNav ? (
          <div className={styles.headerEnd}>
            <DesktopNavigation sections={sections} />
            <MobileNavigation sections={sections} />
          </div>
        ) : null)}
      </div>
    </header>
  );
}
