"use client";

import { Menu } from "lucide-react";
import { type CSSProperties, type MouseEvent, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import impulse from "../impulse.module.css";
import { passage } from "../passage/passage";
import type { SectionLink } from "../sections";
import { opensAside, record } from "../travel";
import styles from "./navigation.module.css";
import panel from "./panel.module.css";
import toggle from "./toggle.module.css";
import { useMenu } from "./use-menu";

/* La cabecera ya está en el principio: basta con subir lo poco que falte. */
function rise(event: MouseEvent) {
  if (opensAside(event)) return;
  event.preventDefault();
  if (location.hash) record("#top");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
}

/* Una sola lista para el escritorio y el teléfono. La cabecera se queda arriba,
   así que mientras se ve la sección actual es siempre Inicio. */
export function Navigation({ label, menu, links }: { label: string; menu: string; links: SectionLink[] }) {
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useMenu(navRef, toggleRef);
  const menuId = useId();

  const go = (event: MouseEvent<HTMLAnchorElement>, here: boolean) => {
    if (here) rise(event);
    else passage.onClick(event);
    /* Si se abre en otra pestaña, el menú sigue como estaba. */
    if (!open || !event.defaultPrevented) return;
    setOpen(false);
    /* En las demás, el foco sigue en el título de la sección. */
    if (here) toggleRef.current?.focus();
  };

  return (
    <nav
      ref={navRef}
      className={styles.nav}
      aria-label={label}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        ref={toggleRef}
        className={toggle.toggle}
        aria-label={menu}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        <Menu aria-hidden="true" strokeWidth={1.8} />
      </Button>
      <div id={menuId} className={panel.panel}>
        <ul className={styles.list}>
          {links.map(({ href, name }, index) => (
            <li key={href} style={{ "--i": index } as CSSProperties}>
              <a
                href={href}
                className={`${styles.option} ${impulse.choice}`}
                aria-current={index === 0 ? "location" : undefined}
                {...passage}
                onClick={(event) => go(event, index === 0)}
              >
                <span className={styles.word}>
                  {name}
                  <span aria-hidden="true" className={`${styles.line} ${impulse.line}`} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
