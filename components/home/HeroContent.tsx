"use client";

import { Fragment } from "react";
import { useLang } from "@/components/LangProvider";
import { SinapsisCta } from "./sinapsis/Sinapsis";
import styles from "./hero.module.css";

export function HeroContent() {
  const { t } = useLang();

  return (
    <div className={styles.content}>
      <h1 id="hero-title" className={styles.title}>
        <span className={styles.titleLead}>
          {t.hero.headline.map((line, i) => (
            <Fragment key={line}>
              {i > 0 ? " " : null}
              <span className={styles.titleLine}><span>{line}</span></span>
            </Fragment>
          ))}
        </span>{" "}
        <span className={styles.titleRest}>{t.hero.headlineRest}</span>
      </h1>

      <p className={styles.lead}>{t.hero.lead}</p>

      <div className={styles.actions}>
        {/* Acción principal provisional: la experiencia definitiva de contacto
            se implementará en una fase posterior. */}
        <SinapsisCta />
      </div>
    </div>
  );
}
