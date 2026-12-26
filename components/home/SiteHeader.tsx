import Image from "next/image";
import Link from "next/link";
import { Navigation } from "./navigation/Navigation";
import { sectionLinks } from "./sections";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";

/* La cabecera comparte el fondo del hero y reserva la acción de contacto
   para el contenido principal. El idioma lo decide el navegador, así que no
   hay selector: a la derecha va la navegación. */
export function SiteHeader({ nav, footer }: Pick<Messages, "nav" | "footer">) {
  return (
    <header className={`home-hero ${styles.header} ${styles.opening}`}>
      <div className={styles.headerInner}>
        <Link href="/" prefetch={false} aria-label={nav.home} className={styles.logoLink}>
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

        <Navigation label={nav.label} menu={nav.menu} links={sectionLinks(footer)} />
      </div>
    </header>
  );
}
