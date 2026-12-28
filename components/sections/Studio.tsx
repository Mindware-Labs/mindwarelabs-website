import { newsreader } from "@/components/home/newsreader";
import type { Lang } from "@/lib/detect-lang";
import { FOUNDERS, type LandingMessages } from "@/lib/landing";
import styles from "./studio.module.css";

export function Studio({ studio, lang }: { studio: LandingMessages["studio"]; lang: Lang }) {
  return (
    <section id="studio" data-ground="soft" aria-label={studio.heading} className={`page-root mist ${newsreader.variable} ${styles.section}`}>
      <div aria-hidden="true" data-seam data-ground="soft" className={`seam ${styles.enter}`} />
      <div className="page-frame">
        <h2 tabIndex={-1} className={styles.statement} data-ink>{studio.statement} <em>{studio.statementRest}</em></h2>
      </div>
      <div aria-hidden="true" data-matter="wave" className={styles.wave} />
      <div className="page-frame">
        <div className={styles.body}>
          <div>
            <ul className={styles.principles}>
              {studio.principles.map(({ title, text }) => (
                <li key={title} data-exit>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
            {FOUNDERS.length > 0 && (
              <ul aria-label={studio.founders} className={styles.founders}>
                {FOUNDERS.map(({ name, role }) => (
                  <li key={name} data-exit><strong>{name}</strong><span>{role[lang]}</span></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div aria-hidden="true" data-seam data-ground="" className={`seam ${styles.exit}`} />
    </section>
  );
}
