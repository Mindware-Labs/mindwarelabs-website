import { ArrowLeft, ArrowRight, LockKeyhole, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/detect-lang";
import { projectHref, projectRoutes, projectsMessages } from "@/lib/projects";
import { newsreader } from "../newsreader";
import { Capture } from "./Capture";
import { Visit } from "./Note";
import { projectIndex } from "./rotation";
import { projectShots } from "./shots";
import { TurnArrow } from "./TurnArrow";
import styles from "./details.module.css";

export function Details({ index, lang }: { index: number; lang: Lang }) {
  const labels = projectsMessages[lang];
  const { key, slug, url } = projectRoutes[index];
  const { title, kind, alt, headline, introduction, chapters, phoneCaption } = labels.items[key];
  const { web, phone } = projectShots[key];
  const back = `/?lang=${lang}&project=${slug}#projects`;
  const neighbors = [-1, 1].map((step) => {
    const route = projectRoutes[projectIndex(index + step, projectRoutes.length)];
    return {
      href: projectHref(route.slug, lang),
      rel: step < 0 ? "prev" as const : "next" as const,
      title: labels.items[route.key].title,
      label: step < 0 ? labels.previous : labels.next,
      Icon: step < 0 ? ArrowLeft : ArrowRight,
    };
  });

  return (
    <div className={`${styles.page} ${newsreader.variable}`}>
      <header className={styles.header} data-project-header="">
        <a href={back} data-return="" className={styles.back}><ArrowLeft aria-hidden="true" />{labels.back}</a>
        <Link href={`/?lang=${lang}`} prefetch={false}>
          <Image src="/images/logos/logo_transparent_background.png" width={3400} height={1171}
            sizes="(max-width: 35rem) 110px, 150px" alt="Mindware Labs" loading="eager" className={styles.logo} />
        </Link>
        <nav aria-label={labels.browse}>
          {neighbors.map(({ href, rel, title, label }) => (
            <TurnArrow key={href} href={href} rel={rel} label={`${label} · ${title}`} className={styles.arrow} />
          ))}
        </nav>
      </header>
      <main>
        <article>
          <div className={styles.mast} data-project-mast="">
            <h1>{title}</h1>
            <p>{kind}</p>
          </div>
          <div className={styles.cover} role="img" aria-label={alt} data-shot="">
            <Capture {...web} eager width={840} sizes="(width >= 60rem) 64vw, 88vw" />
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
          ) : (
            <section className={styles.modules}>
              <h2>{labels.modules}</h2>
              {chapters.map(([heading, text, limit], i) => (
                <details key={heading} open={i === 0}>
                  <summary>{heading}<Plus aria-hidden="true" /></summary>
                  <div className={styles.moduleBody}>
                    <dl>
                      <div><dt>{labels.role}</dt><dd>{text}</dd></div>
                      <div><dt>{labels.limit}</dt><dd>{limit}</dd></div>
                    </dl>
                  </div>
                </details>
              ))}
            </section>
          )}
          {phone && phoneCaption && (
            <figure className={styles.mobile}>
              <div><Capture {...phone} width={260} sizes="(width < 34rem) 57vw, 260px" /></div>
              <figcaption><em>{labels.mobile}</em>{phoneCaption}</figcaption>
            </figure>
          )}
        </article>
      </main>
      <footer className={styles.footer}>
        <a href={back} data-return="" className={styles.back}><ArrowLeft aria-hidden="true" />{labels.back}</a>
        <nav aria-label={labels.browse}>
          {neighbors.map(({ href, rel, title, label, Icon }) => (
            <a key={href} href={href} rel={rel}>
              <span><Icon aria-hidden="true" />{label}</span>
              {title}
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
}
