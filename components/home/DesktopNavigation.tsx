"use client";

import { useRef } from "react";
import { useLang } from "@/components/LangProvider";
import type { NavSection } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useTravelingClip } from "./useTravelingClip";
import styles from "./hero.module.css";

/* Navegación de escritorio con un indicador que viaja entre opciones.

   Una copia de la lista (oculta a lectores de pantalla) pinta el estado
   resaltado: píldora y texto en tinta. `useTravelingClip` la recorta a la
   opción señalada y anima el viaje. Píldora y texto cambian a la vez porque
   son un único elemento que se revela.

   Al salir se desvanece donde está. Mientras hay una opción señalada, las
   demás retroceden un tono. Con teclado sigue al foco visible. Los toques en
   pantallas táctiles no la activan. */
export function DesktopNavigation({ sections }: { sections: readonly NavSection[] }) {
  const { t } = useLang();
  const navRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const indicator = useTravelingClip({ layerRef: highlightRef, itemRefs: linkRefs, pillEm: 2.2 });

  const show = (index: number) => {
    indicator.move(index);
    if (navRef.current) navRef.current.dataset.active = "";
  };

  const hide = () => {
    indicator.hide();
    if (navRef.current) delete navRef.current.dataset.active;
  };

  return (
    <nav
      ref={navRef}
      aria-label={t.nav.label}
      className={styles.desktopNav}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") hide();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hide();
      }}
    >
      <ul className={styles.navList}>
        {sections.map((section, index) => (
          <li key={section}>
            <a
              ref={(node) => {
                linkRefs.current[index] = node;
              }}
              href={`#${section}`}
              className={styles.navLink}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") show(index);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) show(index);
              }}
            >
              {t.nav.sections[section]}
            </a>
          </li>
        ))}
      </ul>

      {/* Estado resaltado: la misma lista, recortada a la opción señalada. */}
      <div ref={highlightRef} aria-hidden="true" className={styles.navHighlight}>
        <ul className={cn(styles.navList, styles.navHighlightList)}>
          {sections.map((section) => (
            <li key={section}>
              <span className={styles.navLink}>{t.nav.sections[section]}</span>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
