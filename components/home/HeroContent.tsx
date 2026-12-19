"use client";

import { Fragment, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { cn } from "@/lib/utils";
import styles from "./hero.module.css";

/* Enter activa el botón sin pasar por `:active`, así que con teclado no
   había respuesta visible. Mientras la tecla está abajo, `data-pressed`
   reproduce el estado de pulsación del CSS. El botón sigue sin destino:
   la experiencia de contacto llegará en una fase posterior. */
const releasePress = (event: { currentTarget: HTMLButtonElement }) => {
  delete event.currentTarget.dataset.pressed;
};

const keyboardPress = {
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
      event.currentTarget.dataset.pressed = "";
    }
  },
  onKeyUp: releasePress,
  onBlur: releasePress,
};

/* `action` sustituye al botón: lo usa el laboratorio de botones (/botones). */
export function HeroContent({ previewCta, action }: { previewCta?: boolean; action?: ReactNode }) {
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
        {action ?? (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className={cn(styles.cta, previewCta && styles.ctaPreview)}
            {...(previewCta ? keyboardPress : undefined)}
          >
            {previewCta ? (
              <>
                <span className={styles.ctaLabel}>{t.hero.cta}</span>
                <span className={styles.ctaIcon} aria-hidden="true">
                  <MessageSquare strokeWidth={1.65} />
                </span>
              </>
            ) : (
              <>
                {t.hero.cta}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
