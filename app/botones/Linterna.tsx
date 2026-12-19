"use client";

import { type PointerEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import hero from "@/components/home/hero.module.css";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  CtaFace,
  keyboardPress,
  LabMobileNavigation,
  releasePress,
  useFollower,
  useLabCopy,
  useReducedMotion,
} from "./shared";
import lab from "./lab.module.css";
import styles from "./linterna.module.css";

/* Linterna. La misma luz que modela el fondo Luz de marca se vuelve
   interactiva: un foco lavanda sigue al puntero por la cápsula y, en el
   botón, una linterna interior ilumina el punto que se señala. */

export function LinternaNav() {
  const { navLabel, option } = useLabCopy();
  const [selected, setSelected] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const follow = useFollower(spotRef, 16);

  /* `x` en píxeles desde el borde interior de la cápsula. La primera vez
     aparece en su sitio; después se desliza. */
  const light = (x: number) => {
    const nav = navRef.current;
    const spot = spotRef.current;
    if (!nav || !spot) return;
    follow(x - spot.offsetWidth / 2, 0, nav.dataset.lit === undefined);
    nav.dataset.lit = "";
  };

  const dim = () => {
    if (navRef.current) delete navRef.current.dataset.lit;
  };

  const pointerX = (event: PointerEvent<HTMLElement>) => {
    const nav = event.currentTarget;
    return event.clientX - nav.getBoundingClientRect().left - nav.clientLeft;
  };

  return (
    <>
      <nav
        ref={navRef}
        aria-label={navLabel}
        className={cn(lab.navBase, styles.nav)}
        onPointerMove={(event) => {
          if (event.pointerType !== "touch") light(pointerX(event));
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") dim();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) dim();
        }}
      >
        <span aria-hidden="true" className={styles.spotClip}>
          <span ref={spotRef} className={styles.spot} />
        </span>
        <ul className={styles.track}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section}>
              <button
                type="button"
                className={cn(lab.optionBase, styles.option)}
                aria-pressed={selected === index}
                onFocus={(event) => {
                  const el = event.currentTarget;
                  if (el.matches(":focus-visible")) light(el.offsetLeft + el.offsetWidth / 2);
                }}
                onClick={() => setSelected(index)}
              >
                {option(index)}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <LabMobileNavigation selected={selected} onSelect={setSelected} />
    </>
  );
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function LinternaCta() {
  const { cta } = useLabCopy();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lightRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const lean = useFollower(buttonRef, 10);
  const glow = useFollower(lightRef, 18);

  /* Coloca la linterna en un punto del botón, en píxeles desde su esquina. */
  const aim = (button: HTMLButtonElement, x: number, y: number, instant: boolean) => {
    const spot = lightRef.current;
    if (!spot) return;
    glow(x - spot.offsetWidth / 2, y - spot.offsetHeight / 2, instant);
    button.dataset.lit = "";
  };

  const local = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, rect };
  };

  const center = (button: HTMLButtonElement) => {
    aim(button, button.offsetWidth / 2, button.offsetHeight / 2, true);
  };

  const press = keyboardPress();

  return (
    <Button
      ref={buttonRef}
      type="button"
      variant="secondary"
      size="lg"
      className={cn(hero.cta, lab.cta, styles.cta)}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const button = event.currentTarget;
        const { x, y, rect } = local(event);
        aim(button, x, y, button.dataset.lit === undefined);
        /* Imán: el botón se inclina hacia el puntero, como mucho 4 × 2,5 px. */
        if (!reduced.current) {
          lean(clamp((x - rect.width / 2) * 0.05, 4), clamp((y - rect.height / 2) * 0.12, 2.5));
        }
      }}
      onPointerLeave={(event) => {
        lean(0, 0);
        /* Con foco de teclado la linterna se queda centrada. */
        if (event.currentTarget.matches(":focus-visible")) center(event.currentTarget);
        else delete event.currentTarget.dataset.lit;
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") return;
        const { x, y } = local(event);
        aim(event.currentTarget, x, y, true);
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch") delete event.currentTarget.dataset.lit;
      }}
      onPointerCancel={(event) => {
        delete event.currentTarget.dataset.lit;
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) center(event.currentTarget);
      }}
      onBlur={(event) => {
        releasePress(event.currentTarget);
        delete event.currentTarget.dataset.lit;
      }}
      {...press}
    >
      <span ref={lightRef} aria-hidden="true" className={styles.light} />
      <CtaFace label={cta} />
    </Button>
  );
}
