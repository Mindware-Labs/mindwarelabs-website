"use client";

import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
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
              <span className={styles.titleLine}>{line}</span>
            </Fragment>
          ))}
        </span>{" "}
        <span className={styles.titleRest}>{t.hero.headlineRest}</span>
      </h1>

      <p className={styles.lead}>{t.hero.lead}</p>

      <div className={styles.actions}>
        {/* Acción principal provisional: la experiencia definitiva de contacto
            se implementará en una fase posterior. */}
        <Button type="button" variant="secondary" size="lg" className={styles.cta}>
          {t.hero.cta}
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
