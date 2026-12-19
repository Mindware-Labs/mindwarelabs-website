"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import hero from "@/components/home/hero.module.css";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CtaFace, keyboardPress, LabMobileNavigation, releasePress, useLabCopy } from "./shared";
import lab from "./lab.module.css";
import styles from "./cota.module.css";

/* Cota. La «especificación anotada» del sistema llevada a la interacción:
   marcas de esquina, como las de un plano, encuadran lo que se señala. En
   la barra viajan de una opción a otra y la seleccionada se subraya con un
   trazo que se dibuja; en el botón, las marcas de corte se cierran a su
   alrededor y lo sujetan al pulsar. Sin cifras: las marcas no miden nada. */

const CORNERS = ["tl", "tr", "bl", "br"] as const;

export function CotaNav() {
  const { navLabel, option } = useLabCopy();
  const [selected, setSelected] = useState(0);
  const navRef = useRef<HTMLElement>(null);

  /* La primera vez el marco aparece en su sitio y se cierra; después viaja. */
  const frame = (el: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const first = nav.dataset.on === undefined;
    if (first) nav.dataset.instant = "";
    nav.style.setProperty("--x", `${el.offsetLeft}px`);
    nav.style.setProperty("--w", `${el.offsetWidth}px`);
    if (first) {
      void nav.offsetWidth;
      delete nav.dataset.instant;
    }
    nav.dataset.on = "";
  };

  const release = () => {
    if (navRef.current) delete navRef.current.dataset.on;
  };

  return (
    <>
      <nav
        ref={navRef}
        aria-label={navLabel}
        className={cn(lab.navBase, styles.nav)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") release();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) release();
        }}
      >
        <span aria-hidden="true" className={styles.frame}>
          {CORNERS.map((corner) => (
            <span key={corner} className={cn(styles.corner, styles[corner])} />
          ))}
        </span>
        <ul className={styles.track}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section}>
              <button
                type="button"
                className={cn(lab.optionBase, styles.option)}
                aria-pressed={selected === index}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") frame(event.currentTarget);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) frame(event.currentTarget);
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

export function CotaCta() {
  const { cta } = useLabCopy();

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      className={cn(hero.cta, lab.cta, styles.cta)}
      onBlur={(event) => releasePress(event.currentTarget)}
      {...keyboardPress()}
    >
      {CORNERS.map((corner) => (
        <span key={corner} aria-hidden="true" className={cn(styles.mark, styles[corner])} />
      ))}
      <CtaFace label={cta} />
    </Button>
  );
}
