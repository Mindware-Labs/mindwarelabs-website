"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { MobileNavigation } from "@/components/home/MobileNavigation";
import { useTravelingClip } from "@/components/home/useTravelingClip";
import { NAV_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./navigation.module.css";

/* Solo en /fondo. Las opciones aún no tienen destino: se seleccionan.

   Dos capas animadas, de menos a más peso:
   1. Un fantasma tenue sigue al puntero y al foco visible. Aparece en su
      sitio, viaja entre opciones y se desvanece al salir.
   2. La selección es una copia de la lista recortada a la opción elegida.
      Viaja al pulsar, estirándose hacia el destino.
   Las demás etiquetas retroceden un tono mientras el puntero está encima.
   El motor de recorte es el de la navegación de la portada
   (components/home/useTravelingClip.ts). */
export function PreviewNavigation() {
  const { t } = useLang();
  const [selected, setSelected] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const firstRef = useRef(true);

  const ghost = useTravelingClip({ layerRef: ghostRef, itemRefs: optionRefs, settlePx: 2 });
  const selection = useTravelingClip({ layerRef: selectionRef, itemRefs: optionRefs });

  /* La selección se coloca sin animar la primera vez y viaja después. */
  useLayoutEffect(() => {
    selection.move(selected, { instant: firstRef.current });
    firstRef.current = false;
  }, [selected, selection]);

  /* Recoloca las capas si cambia el ancho (fuentes, ventana). */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const resync = () => {
      selection.sync();
      ghost.sync();
    };
    document.fonts?.ready.then(resync);
    const observer = new ResizeObserver(resync);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [selection, ghost]);

  const point = (index: number) => {
    ghost.move(index);
    if (navRef.current) navRef.current.dataset.active = "";
  };

  const release = () => {
    ghost.hide();
    if (navRef.current) delete navRef.current.dataset.active;
  };

  const label = (index: number) => t.nav.sections[NAV_SECTIONS[index]];

  return (
    <>
      <nav
        ref={navRef}
        aria-label={t.nav.label}
        className={styles.desktop}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") release();
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) release();
        }}
      >
        <div ref={ghostRef} aria-hidden="true" className={styles.ghost} />

        <ul className={styles.track}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section}>
              <button
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                className={styles.option}
                aria-pressed={selected === index}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") point(index);
                }}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) point(index);
                }}
                onClick={() => setSelected(index)}
              >
                {label(index)}
              </button>
            </li>
          ))}
        </ul>

        {/* Estado seleccionado: la misma lista, recortada a la opción elegida. */}
        <div ref={selectionRef} aria-hidden="true" className={styles.selection}>
          <ul className={cn(styles.track, styles.selectionTrack)}>
            {NAV_SECTIONS.map((section, index) => (
              <li key={section} data-selected={selected === index ? "" : undefined}>
                <span className={styles.option}>{label(index)}</span>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <MobileNavigation toggleClassName={styles.mobileToggle}>
        <ul className={styles.mobile}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section}>
              <button
                type="button"
                className={styles.mobileOption}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                {label(index)}
              </button>
            </li>
          ))}
        </ul>
      </MobileNavigation>
    </>
  );
}
