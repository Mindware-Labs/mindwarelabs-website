import { Fragment } from "react";
import { SinapsisCta } from "./sinapsis/Sinapsis";
import type { Messages } from "@/lib/translations";
import styles from "./hero.module.css";

export function HeroContent({ hero }: { hero: Messages["hero"] }) {
  return (
    <div className={styles.content}>
      <h1 id="hero-title" className={styles.title}>
        <span className={styles.titleLead}>
          {hero.headline.map((line, i) => (
            <Fragment key={line}>
              {i > 0 ? " " : null}
              <span className={styles.titleLine}>{line}</span>
            </Fragment>
          ))}
        </span>{" "}
        <span className={styles.titleRest}>{hero.headlineRest}</span>
      </h1>

      <p className={styles.lead}>{hero.lead}</p>

      <div className={styles.actions}>
        {/* Acción principal provisional: la experiencia definitiva de contacto
            se implementará en una fase posterior. */}
        <SinapsisCta label={hero.cta} />
      </div>
    </div>
  );
}
