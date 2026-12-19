"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import type { NavSection } from "@/lib/site";
import styles from "./hero.module.css";

/* Menú de secciones por debajo de 48rem. Patrón de divulgación: el botón
   abre y cierra una lista de enlaces que sigue en el orden del documento.
   Se cierra al elegir una opción, con Escape (el foco vuelve al botón), al
   pulsar fuera, cuando el foco sale del menú o cuando la ventana se ensancha
   hasta mostrar la navegación de escritorio. */
type MobileNavigationProps = { toggleClassName?: string } & (
  | { sections: readonly NavSection[]; children?: never }
  | { sections?: never; children: ReactNode }
);

export function MobileNavigation({ sections, children, toggleClassName }: MobileNavigationProps) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  /* Si la ventana pasa a 48rem o más (al girar una tableta, por ejemplo), el
     menú desaparece: se cierra para no volver a aparecer abierto. */
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(width >= 48rem)");
    const close = () => {
      if (wide.matches) setOpen(false);
    };
    close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={styles.mobileNav}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (open && next && !rootRef.current?.contains(next)) setOpen(false);
      }}
    >
      <Button
        ref={toggleRef}
        variant="ghost"
        size="icon"
        className={toggleClassName}
        aria-label={t.nav.menu}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </Button>

      <nav
        id={menuId}
        aria-label={t.nav.label}
        hidden={!open}
        className={styles.menuPanel}
        onClick={(event) => {
          if (!(event.target instanceof Element)) return;
          const action = event.target.closest("a, button");
          if (!action) return;
          setOpen(false);
          if (action.matches("button")) toggleRef.current?.focus();
        }}
      >
        {sections ? (
          <ul>
            {sections.map((section) => (
              <li key={section}>
                <a href={`#${section}`} className={`${styles.menuLink} text-label`}>
                  {t.nav.sections[section]}
                </a>
              </li>
            ))}
          </ul>
        ) : children}
      </nav>
    </div>
  );
}
