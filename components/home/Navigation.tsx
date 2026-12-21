"use client";

import { Menu } from "lucide-react";
import { type CSSProperties, useEffect, useId, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { Button } from "@/components/ui/button";
import { NAV_SECTIONS } from "@/lib/site";
import styles from "./navigation.module.css";

/* Una sola lista conserva la selección al cambiar de orientación. Las opciones
   siguen siendo provisionales hasta que existan las secciones de la portada. */
export function Navigation() {
  const { t } = useLang();
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(width >= 48rem)");
    const close = () => setOpen(false);
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
      toggleRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) close();
    };
    wide.addEventListener("change", close);
    document.addEventListener("keydown", onEscape);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  if (!NAV_SECTIONS.length) return null;

  return (
    <nav
      ref={navRef}
      className={styles.nav}
      aria-label={t.nav.label}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        type="button"
        ref={toggleRef}
        variant="ghost"
        size="icon"
        className={styles.toggle}
        aria-label={t.nav.menu}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        <Menu aria-hidden="true" strokeWidth={1.8} />
      </Button>
      <div
        id={menuId}
        className={styles.panel}
        style={{ "--count": NAV_SECTIONS.length, "--selected": selected } as CSSProperties}
      >
        <span aria-hidden="true" className={styles.indicator} />
        <ul className={styles.list}>
          {NAV_SECTIONS.map((section, index) => (
            <li key={section} style={{ "--i": index } as CSSProperties}>
              <button
                type="button"
                className={styles.option}
                aria-pressed={index === selected}
                onClick={() => {
                  setSelected(index);
                  if (open) {
                    setOpen(false);
                    toggleRef.current?.focus();
                  }
                }}
              >
                <span>{t.nav.sections[section]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
