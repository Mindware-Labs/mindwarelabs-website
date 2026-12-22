"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "./ProjectCard";
import styles from "./projects.module.css";

type Project = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  scope: readonly string[];
  alt: string;
  picture: ReactNode;
};

type Props = {
  children: ReactNode;
  projects: readonly Project[];
  labels: { previous: string; next: string; close: string };
};

function morph(animate: boolean, change: () => void) {
  if (animate && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(change);
  } else {
    change();
  }
}

export function Gallery({ projects, labels, children }: Props) {
  const intro = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState(0);
  const project = projects[current];

  /* Solo preparamos las tarjetas fuera de pantalla. Una visita directa al
     ancla, una restauración de scroll o una carga sin JS conserva la imagen. */
  useEffect(() => {
    const list = grid.current;
    if (!list || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const item = entry.target as HTMLElement;
        if (!entry.isIntersecting) {
          item.dataset.entry = "waiting";
          continue;
        }
        observer.unobserve(item);
        if (item.dataset.entry === "waiting") item.dataset.entry = "playing";
      }
    });
    if (intro.current) observer.observe(intro.current);
    for (const card of list.children) observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const show = (index: number, animate: boolean) => {
    dialog.current?.toggleAttribute("data-gutter", window.innerWidth > document.documentElement.clientWidth);
    flushSync(() => { setCurrent(index); setDirection(0); });
    morph(animate, () => {
      flushSync(() => setOpen(true));
      dialog.current?.showModal();
    });
  };

  const hide = (animate: boolean) => {
    morph(animate, () => {
      dialog.current?.close();
      flushSync(() => setOpen(false));
      const button = buttons.current[current];
      button?.closest("li")?.scrollIntoView({ block: "nearest", behavior: "instant" });
      button?.focus({ preventScroll: true });
    });
  };

  const step = (offset: number, animate: boolean) => {
    setDirection(animate ? offset : 0);
    setCurrent((index) => (index + offset + projects.length) % projects.length);
  };

  return (
    <>
      <div ref={intro} className={styles.intro}>{children}</div>
      <ul ref={grid} className={styles.grid}>
        {projects.map(({ id, title, kind, alt, picture }, index) => (
          <ProjectCard
            key={id}
            title={title}
            kind={kind}
            alt={alt}
            picture={picture}
            morphing={!open && current === index}
            buttonRef={(element) => { buttons.current[index] = element; }}
            onOpen={(animate) => show(index, animate)}
          />
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        className={styles.dialog}
        onCancel={(event) => { event.preventDefault(); hide(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) hide(true); }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1, false);
          }
        }}
      >
        {open && (
          <div className={styles.sheet} data-direction={direction}>
            <div className={styles.toolbar}>
              <Button className={styles.close} aria-label={labels.close} onClick={(event) => hide(event.detail > 0)}>
                <X aria-hidden="true" />
              </Button>
              <div className={styles.controls}>
                <Button aria-label={labels.previous} onClick={(event) => step(-1, event.detail > 0)}>
                  <ArrowLeft aria-hidden="true" />
                </Button>
                <span>{current + 1} <span>/</span> {projects.length}</span>
                <Button aria-label={labels.next} onClick={(event) => step(1, event.detail > 0)}>
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            </div>
            <div role="img" aria-label={project.alt} className={styles.large} style={{ viewTransitionName: "project-picture" }}>
              <div key={current} className={styles.zoom}>{project.picture}</div>
            </div>
            <div className={styles.about} aria-live="polite" aria-atomic="true">
              <div key={current}>
                <h3 id="project-title">{project.title}</h3>
                <p className={styles.kind}>{project.kind}</p>
                <p className={styles.summary}>{project.summary}</p>
                <ul className={styles.scope}>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
