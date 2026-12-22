"use client";

import { Menu } from "lucide-react";
import { type CSSProperties, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Messages } from "@/lib/translations";
import styles from "./navigation.module.css";

type Span = { id: string; top: number; bottom: number };
type Layout = { height: number; nights: Span[]; sections: Span[] };

/* Una sola lista de enlaces para escritorio y móvil. Señala la sección que se
   está leyendo y ajusta la cabecera a la dirección y al fondo de la página. */
export function Navigation({ nav, query }: { nav: Messages["nav"]; query: string }) {
  const [selected, setSelected] = useState(-1);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const lookRef = useRef("");
  const sync = useEffectEvent((down: boolean, layout: Layout) => {
    const header = navRef.current?.closest("header");
    if (!header) return;
    const { scrollY, innerHeight } = window;
    const { height, nights, sections } = layout;
    const under = ({ top, bottom }: Span, y: number) => top <= scrollY + y && bottom > scrollY + y;
    const hidden = down && !open && scrollY > innerHeight * 0.5;
    const solid = scrollY > 24;
    const tone = nights.some((span) => under(span, height / 2)) ? "night" : "day";
    /* Escribir solo al cambiar: una variable en `html` recalcula toda la página. */
    const look = `${solid} ${hidden} ${tone} ${height}`;
    if (look !== lookRef.current) {
      lookRef.current = look;
      header.toggleAttribute("data-solid", solid);
      header.toggleAttribute("data-hidden", hidden);
      header.dataset.tone = tone;
      document.documentElement.style.setProperty("--header-space", hidden ? "0px" : `${height}px`);
    }
    const current = sections.find((span) => under(span, innerHeight * 0.45));
    setSelected(nav.links.findIndex(({ id }) => id === current?.id));
  });

  useEffect(() => {
    let last = window.scrollY;
    let down = false;
    let frame = 0;
    let layout: Layout | null = null;
    const measure = (): Layout => {
      const spans = (selector: string) => Array.from(document.querySelectorAll(selector), (element) => {
        const box = element.getBoundingClientRect();
        return { id: element.id, top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
      });
      return {
        height: navRef.current?.closest("header")?.offsetHeight ?? 0,
        nights: spans("[data-night]"),
        sections: spans("main > section[id]"),
      };
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) > 4) {
        down = y > last;
        last = y;
      }
      layout ??= measure();
      sync(down, layout);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    const observer = new ResizeObserver(() => {
      layout = null;
      queue();
    });
    observer.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      observer.disconnect();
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
