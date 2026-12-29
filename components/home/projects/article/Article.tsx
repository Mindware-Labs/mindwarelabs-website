import { LockKeyhole } from "lucide-react";
import type { Lang } from "@/lib/detect-lang";
import { projectRoutes, projectsMessages } from "@/lib/projects";
import { messages } from "@/lib/translations";
import { newsreader } from "../../newsreader";
import { SkipLink } from "../../SkipLink";
import { Capture } from "../Capture";
import { Visit } from "../controls/Visit";
import { projectShots, webSizes } from "../shots";
import { ArticleFooter } from "./ArticleFooter";
import { ArticleHeader } from "./ArticleHeader";
import { Modules } from "./Modules";
import { neighborsOf } from "./neighbors";
import styles from "./article.module.css";
import light from "./sheet.module.css";

/* Un sitio público se cuenta por capítulos. Un sistema interno, por módulos. */
export function Article({ index, lang }: { index: number; lang: Lang }) {
  const { items, ...labels } = projectsMessages[lang];
  const { key, slug, url } = projectRoutes[index];
  const { title, kind, alt, headline, introduction, chapters, phoneCaption } = items[key];
  const { web, phone } = projectShots[key];
  const links = { lang, slug, neighbors: neighborsOf(index, lang) };

  return (
    <div className={`${styles.page} ${newsreader.variable}`}>
      <SkipLink>{messages[lang].nav.skip}</SkipLink>
      <div aria-hidden="true" className={light.sheet} data-project-light="" />
      <ArticleHeader {...links} />
      <main id="content" tabIndex={-1}>
        <article>
          <div className={styles.mast} data-project-mast="">
            <h1>{title}</h1>
            <p>{kind}</p>
          </div>
          <div className={styles.cover} role="img" aria-label={alt} data-shot="">
            <Capture {...web} eager sizes={webSizes} />
          </div>
          <div className={styles.lead}>
            <h2>{headline}</h2>
            <p>{introduction}</p>
            {url ? <Visit title={title} url={url} labels={labels} /> : (
              <p className={styles.private}><LockKeyhole size={16} aria-hidden="true" />{labels.internal}</p>
            )}
          </div>

          {url ? (
            <div className={styles.story}>
              {chapters.map(([heading, text]) => (
                <section key={heading}>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                </section>
              ))}
            </div>
          ) : <Modules chapters={chapters} labels={labels} />}

          {phone && phoneCaption && (
            <figure className={styles.mobile}>
              <div><Capture {...phone} sizes="(width < 34rem) 57vw, 260px" /></div>
              <figcaption><em>{labels.mobile}</em>{phoneCaption}</figcaption>
            </figure>
          )}
        </article>
      </main>
      <ArticleFooter {...links} />
    </div>
  );
}
