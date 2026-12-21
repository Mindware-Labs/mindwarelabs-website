"use client";

import { Fragment, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import styles from "./hero.module.css";

/* `action` sustituye al botón: lo usa /fondo para montar el CTA de
   Sinapsis. */
export function HeroContent({ action }: { action?: ReactNode }) {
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
        {action ?? (
          <Button type="button" variant="secondary" size="lg" className={styles.cta}>
            {t.hero.cta}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
