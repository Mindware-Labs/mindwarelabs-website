import Image from "next/image";
import type { Lang } from "@/lib/detect-lang";
import { projectsMessages } from "@/lib/projects";
import { TurnArrow } from "../controls/TurnArrow";
import { BackLink } from "./BackLink";
import type { Neighbor } from "./neighbors";
import styles from "./header.module.css";

/* Todos los enlaces son de documento: la portada y los artículos se abren
   siempre con su propio HTML y con la transición del navegador. */
export function ArticleHeader({ lang, slug, neighbors }: { lang: Lang; slug: string; neighbors: Neighbor[] }) {
  return (
    <header className={styles.header} data-project-header="">
      <BackLink lang={lang} slug={slug} />
      <a href={`/?lang=${lang}`}>
        <Image src="/images/logos/logo_transparent_background.png" width={3400} height={1171}
          sizes="(max-width: 35rem) 110px, 150px" alt="Mindware Labs" loading="eager" className={styles.logo} />
      </a>
      <nav aria-label={projectsMessages[lang].browse}>
        {neighbors.map(({ href, rel, title, label }) => (
          <TurnArrow key={href} href={href} rel={rel} label={`${label} · ${title}`} className={styles.arrow} />
        ))}
      </nav>
    </header>
  );
}
