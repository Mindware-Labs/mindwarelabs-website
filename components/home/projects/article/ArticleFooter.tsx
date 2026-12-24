import type { Lang } from "@/lib/detect-lang";
import { projectsMessages } from "@/lib/projects";
import { Disc } from "../controls/Arrow";
import surface from "../controls/control.module.css";
import { BackLink } from "./BackLink";
import { ContactLink } from "./ContactLink";
import type { Neighbor } from "./neighbors";
import styles from "./footer.module.css";

export function ArticleFooter({ lang, slug, neighbors }: { lang: Lang; slug: string; neighbors: Neighbor[] }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.ways}>
        <BackLink lang={lang} slug={slug} />
        <ContactLink lang={lang} />
      </div>
      <nav aria-label={projectsMessages[lang].browse}>
        {neighbors.map(({ href, rel, title, label }) => (
          <a key={href} href={href} rel={rel} className={surface.control}>
            <Disc />
            <span><small>{label}</small>{title}</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}
