"use client";

import { useRef } from "react";
import { useLang } from "@/components/LangProvider";
import { Button } from "@/components/ui/button";
import styles from "./sinapsis.module.css";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Reinicia la animación de disparo aunque ya estuviera marcada. */
function fire(el: HTMLElement | null | undefined) {
  if (!el || prefersReduced()) return;
  delete el.dataset.fire;
  void el.offsetWidth;
  el.dataset.fire = "";
}

function SynapseChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.icon}>
      <path className={styles.bubble} d="M5.25 13.45A8.1 6.5 0 1 1 8.6 16.14" />
      <circle cx="4.75" cy="18.25" r="1.55" fill="currentColor" />
      <path className={styles.fiber} d="M9.2 10.4H15.6" />
      <g className={styles.dots}>
        <circle cx="9.2" cy="10.4" r="1.6" />
        <circle cx="12.4" cy="10.4" r="1.6" />
        <circle cx="15.6" cy="10.4" r="1.6" />
      </g>
    </svg>
  );
}

export function SinapsisCta() {
  const { t } = useLang();
  const sheenRef = useRef<HTMLSpanElement>(null);
  const wavesRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);

  /* Si el puntero llega durante la apertura, se completa el mismo reflejo. */
  const illuminate = () => {
    const sheen = sheenRef.current;
    if (!sheen || prefersReduced() || sheen.getAnimations().length) return;
    sheen.animate(
      [
        { transform: "translateX(-100%)", opacity: 0 },
        { opacity: 1, offset: 0.32 },
        { opacity: 1, offset: 0.68 },
        { transform: "translateX(200%)", opacity: 0 },
      ],
      { duration: 900, easing: "cubic-bezier(0.32, 0, 0.2, 1)" },
    );
  };

  /* Onda desde un punto en coordenadas de pantalla, o desde el centro. Su
     radio llega a la esquina más lejana. */
  const pulse = (button: HTMLButtonElement, clientX?: number, clientY?: number) => {
    fire(chipRef.current);
    const layer = wavesRef.current;
    if (!layer) return;
    const rect = button.getBoundingClientRect();
    const x = clientX === undefined ? rect.width / 2 : clientX - rect.left;
    const y = clientY === undefined ? rect.height / 2 : clientY - rect.top;
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    const wave = document.createElement("span");
    wave.className = styles.wave;
    Object.assign(wave.style, {
      width: `${radius * 2}px`,
      height: `${radius * 2}px`,
      left: `${x - radius}px`,
      top: `${y - radius}px`,
    });
    layer.append(wave);
    const animation = prefersReduced()
      ? wave.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 320, easing: "ease-out" })
      : wave.animate(
          [
            { scale: 0.06, opacity: 1 },
            { scale: 1, opacity: 0 },
          ],
          { duration: 640, easing: EASE_OUT },
        );
    animation.onfinish = () => wave.remove();
  };

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className={styles.cta}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        event.currentTarget.dataset.hover = "";
        illuminate();
      }}
      onPointerLeave={(event) => { delete event.currentTarget.dataset.hover; }}
      onPointerDown={(event) => {
        if (event.button === 0) pulse(event.currentTarget, event.clientX, event.clientY);
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) illuminate();
      }}
      onBlur={(event) => { delete event.currentTarget.dataset.pressed; }}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
          event.currentTarget.dataset.pressed = "";
          pulse(event.currentTarget);
        }
      }}
      onKeyUp={(event) => {
        if (event.key === "Enter" || event.key === " ") delete event.currentTarget.dataset.pressed;
      }}
    >
      <span className={styles.surface}>
        <span ref={sheenRef} aria-hidden="true" className={styles.sheen} />
        <span ref={wavesRef} aria-hidden="true" className={styles.waves} />
        <span>{t.hero.cta}</span>
        <span
          ref={chipRef}
          aria-hidden="true"
          className={styles.chip}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.animationName.includes("connect")) illuminate();
            if (event.animationName.includes("chipFire")) delete event.currentTarget.dataset.fire;
          }}
        >
          <SynapseChat />
        </span>
      </span>
    </Button>
  );
}
