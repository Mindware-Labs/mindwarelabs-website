"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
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

type Props = { projects: readonly Project[]; labels: { previous: string; next: string; close: string } };

/* Hace el cambio dentro de una transición de vista, si el navegador la ofrece
   y la persona acepta movimiento. */
function morph(change: () => void) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change));
}

/* Al elegir un proyecto, su imagen crece hasta ocupar la ficha. Al cerrarla,
   vuelve a la tarjeta del último proyecto visto. */
export function Gallery({ projects, labels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [origin, setOrigin] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const project = projects[current];

  const show = (index: number) => {
    flushSync(() => { setCurrent(index); setOrigin(index); });
    morph(() => { setOpen(true); dialog.current?.showModal(); });
  };
  const hide = () => {
    flushSync(() => setOrigin(current));
    morph(() => {
      setOpen(false);
      dialog.current?.close();
      const button = buttons.current[current];
      button?.closest("li")?.scrollIntoView({ block: "nearest", behavior: "instant" });
      button?.focus({ preventScroll: true });
    });
  };
  const step = (offset: number) => setCurrent((index) => (index + offset + projects.length) % projects.length);

  return (
    <>
      <ul className={styles.grid}>
        {projects.map(({ id, title, kind, alt, picture }, index) => (
          <ProjectCard
            key={id}
            title={title}
            kind={kind}
            alt={alt}
            picture={picture}
            morphing={!open && origin === index}
            buttonRef={(element) => { buttons.current[index] = element; }}
            onOpen={() => show(index)}
          />
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        className={styles.dialog}
        onCancel={(event) => { event.preventDefault(); hide(); }}
        onClick={(event) => { if (event.target === event.currentTarget) hide(); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
      >
        {open && (
          <div className={styles.sheet}>
            <div role="img" aria-label={project.alt} className={styles.large} style={{ viewTransitionName: "project-picture" }}>
              <div key={current} data-reveal={current === origin ? "done" : "playing"} className={styles.zoom}>{project.picture}</div>
            </div>
            <div className={styles.about}>
              <div aria-live="polite">
                <h3 id="project-title">{project.title}</h3>
                <p className={styles.kind}>{project.kind}</p>
                <p className={styles.summary}>{project.summary}</p>
                <ul className={styles.scope}>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <div className={styles.controls}>
                <button type="button" aria-label={labels.previous} onClick={() => step(-1)}><ArrowLeft aria-hidden="true" /></button>
                <button type="button" aria-label={labels.next} onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
                <button type="button" aria-label={labels.close} onClick={hide}><X aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
