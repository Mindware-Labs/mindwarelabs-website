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
              <span data-leave className={styles.titleLine}>{line}</span>
            </Fragment>
          ))}
        </span>{" "}
        <span data-leave className={styles.titleRest}>{hero.headlineRest}</span>
      </h1>

      <p data-leave className={styles.lead}>{hero.lead}</p>

      <div data-leave className={styles.actions}>
        <SinapsisCta label={hero.cta} href="#contact" />
      </div>
    </div>
  );
}
