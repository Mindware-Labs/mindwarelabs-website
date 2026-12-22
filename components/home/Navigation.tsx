"use client";

import { Menu } from "lucide-react";
import { type CSSProperties, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Messages } from "@/lib/translations";
import styles from "./navigation.module.css";

/* Una sola lista de enlaces para escritorio y móvil. Señala la sección que se
   está leyendo y ajusta la cabecera a la dirección y al fondo de la página. */
export function Navigation({ nav, query }: { nav: Messages["nav"]; query: string }) {
  const [selected, setSelected] = useState(-1);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const sync = useEffectEvent((down: boolean) => {
    const header = navRef.current?.closest("header");
    if (!header) return;
    const { scrollY, innerHeight } = window;
    const line = header.offsetHeight / 2;
    const under = (element: Element, y: number) => {
      const box = element.getBoundingClientRect();
      return box.top <= y && box.bottom > y;
    };
    const hidden = down && !open && scrollY > innerHeight * 0.5;
    header.toggleAttribute("data-solid", scrollY > 24);
    header.toggleAttribute("data-hidden", hidden);
    header.dataset.tone = Array.from(document.querySelectorAll("[data-night]")).some((element) => under(element, line)) ? "night" : "day";
    document.documentElement.style.setProperty("--header-space", hidden ? "0px" : `${header.offsetHeight}px`);
    const current = Array.from(document.querySelectorAll("main > section[id]")).find((element) => under(element, innerHeight * 0.45));
    setSelected(nav.links.findIndex(({ id }) => id === current?.id));
  });

  useEffect(() => {
    let last = window.scrollY;
    let down = false;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) > 4) {
        down = y > last;
        last = y;
      }
      sync(down);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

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

  return (
    <nav
      ref={navRef}
      className={styles.nav}
      aria-label={nav.label}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        type="button"
        ref={toggleRef}
        className={styles.toggle}
        aria-label={nav.menu}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        <Menu aria-hidden="true" strokeWidth={1.8} />
      </Button>
      <div
        id={menuId}
        className={styles.panel}
        style={{ "--count": nav.links.length, "--selected": Math.max(0, selected) } as CSSProperties}
      >
        <span aria-hidden="true" data-idle={selected < 0 || undefined} className={styles.indicator} />
        <ul className={styles.list}>
          {nav.links.map(({ id, label }, index) => (
            <li key={id} style={{ "--i": index } as CSSProperties}>
              <a
                href={`/${query}#${id}`}
                className={styles.option}
                aria-current={index === selected ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
