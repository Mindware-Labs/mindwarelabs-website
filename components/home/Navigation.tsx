"use client";

import { Menu } from "lucide-react";
import { type CSSProperties, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Messages } from "@/lib/translations";
import { diveSpan, LAST_TURN, pageTop, PORTAL } from "@/components/motion/scenes";
import { passage } from "./passage/passage";
import styles from "./navigation.module.css";

type Span = { id: string; top: number; bottom: number };
/* `clear`: el fondo está fijo y nada pasa por debajo; la cabecera lo deja ver. */
/* `quiet`: escena fija que ocupa la pantalla; la cabecera espera a que termine. */
type Ground = Span & { ground: string; clear?: boolean; quiet?: boolean };
type Layout = { height: number; grounds: Ground[]; sections: Span[]; clear: number };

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
    const { height, grounds, sections, clear } = layout;
    const under = ({ top, bottom }: Span, y: number) => top <= scrollY + y && bottom > scrollY + y;
    const solid = scrollY > Math.max(24, clear);
    const over = grounds.findLast((span) => under(span, height / 2));
    /* Durante la inmersión del hero la cabecera deja ver la escena. */
    const hidden = (down || Boolean(over?.quiet)) && !open && scrollY > innerHeight * (clear ? 0.08 : 0.5);
    const ground = over?.ground ?? "";
    /* Escribir solo al cambiar: una variable en `html` recalcula toda la página. */
    const look = `${solid} ${hidden} ${ground} ${over?.clear} ${height}`;
    if (look !== lookRef.current) {
      lookRef.current = look;
      header.toggleAttribute("data-solid", solid);
      header.toggleAttribute("data-hidden", hidden);
      header.dataset.ground = ground;
      header.toggleAttribute("data-clear", Boolean(over?.clear));
      /* Solo en la barra de Proceso: en `html` recalcularía la página entera. */
      document.querySelector<HTMLElement>("[data-rail-space]")?.style.setProperty("--header-space", hidden ? "0px" : `${height}px`);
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
        const top = pageTop(element);
        return { id: element.id, top, bottom: top + element.getBoundingClientRect().height };
      });
      const grounds: Ground[] = [];
      document.querySelectorAll<HTMLElement>("main [data-ground], footer[data-ground]").forEach((element) => {
        const top = pageTop(element);
        /* El reposo entre paneles sigue siendo del que está a la vista. */
        const stacked = element.parentElement?.dataset.stacked !== undefined && element.nextElementSibling;
        const bottom = stacked ? pageTop(stacked) : top + element.offsetHeight;
        const { ground = "" } = element.dataset;
        /* Un panel apilado que cabe en pantalla, salvo el último, que se va. */
        const pinned = element.parentElement?.dataset.stacked !== undefined && element.nextElementSibling !== null && element.offsetHeight <= innerHeight + 1;
        /* La sala de Proceso cambia de luz con el borde a media ventana. */
        const roomed = element.closest("[data-roomed]") !== null;
        const early = roomed ? innerHeight / 2 : 0;
        const leaves = roomed && !element.nextElementSibling ? innerHeight * LAST_TURN.to : early;
        /* En el paso entre dos fondos no hay texto: la cabecera lo deja ver. */
        grounds.push({ id: "", top: element.previousElementSibling ? top - early : top, bottom: bottom - leaves, ground, clear: pinned || element.dataset.seam !== undefined });
        if (element.dataset.quiet !== undefined) grounds.push({ id: "", top, bottom: bottom - innerHeight, ground, quiet: true });
      });
      /* El portal del hero oscurece la pantalla antes de llegar a Servicios. */
      const dive = diveSpan();
      if (dive && dive.hold > 1) grounds.push({ id: "", ground: "night", top: dive.start + dive.hold * PORTAL.to, bottom: dive.start + dive.hold });
      return {
        height: navRef.current?.closest("header")?.offsetHeight ?? 0,
        grounds,
        clear: dive && dive.hold > 1 ? dive.start + dive.hold : 0,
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
        <span aria-hidden="true" data-idle={selected < 0 || nav.links[selected].id === "contact" || undefined} className={styles.indicator} />
        <ul className={styles.list}>
          {nav.links.map(({ id, label }, index) => (
            <li key={id} style={{ "--i": index } as CSSProperties}>
              <a
                href={`/${query}#${id}`}
                className={id === "contact" ? `${styles.option} ${styles.contact}` : styles.option}
                aria-current={index === selected ? "location" : undefined}
                {...passage}
                onClick={(event) => {
                  setOpen(false);
                  passage.onClick(event);
                }}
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
