"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { projects } from "../projects";
import shared from "../shared.module.css";
import styles from "./gallery.module.css";

/* Aplica el cambio dentro de una transición de vista, si el navegador la
   ofrece y la persona acepta movimiento. */
function morph(change: () => void) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change));
}

/* Galería: cada proyecto tiene su propio tamaño. Al elegirlo, la misma imagen
   crece hasta ocupar la ficha. */
export function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<number | null>(null);
  const project = projects[current];

  const show = (index: number) => {
    flushSync(() => { setCurrent(index); setOrigin(index); });
    morph(() => { setOpen(true); dialog.current?.showModal(); });
  };
  const hide = () => {
    flushSync(() => setOrigin(current));
    morph(() => { setOpen(false); dialog.current?.close(); });
  };
  const step = (offset: number) => setCurrent((index) => (index + offset + projects.length) % projects.length);

  return (
    <section id="proyectos" aria-labelledby="projects-title" className={`${shared.section} ${styles.section}`}>
      <div className={shared.frame}>
        <h2 id="projects-title" className={shared.heading}>Proyectos, <em>de&nbsp;cerca.</em></h2>
        <ul className={styles.grid}>
          {projects.map(({ id, title, kind, alt, Visual }, index) => (
            <li key={id} className={styles.card}>
              <div
                role="img"
                aria-label={alt}
                className={`${styles.picture} ${shared.reveal}`}
                style={{ viewTransitionName: !open && origin === index ? "project-picture" : undefined, animationDelay: `${index * 110}ms` }}
              >
                <div className={styles.zoom}><Visual /></div>
              </div>
              <h3><button type="button" aria-haspopup="dialog" onClick={() => show(index)}>{title}</button></h3>
              <p>{kind}</p>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        className={styles.dialog}
        onCancel={(event) => { event.preventDefault(); hide(); }}
        onClick={(event) => { if (event.target === event.currentTarget) hide(); }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.stopPropagation();
          step(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        {open && (
          <div className={styles.sheet}>
            <div role="img" aria-label={project.alt} className={styles.large} style={{ viewTransitionName: "project-picture" }}>
              <div key={current} className={`${styles.zoom} ${current === origin ? "" : shared.reveal}`}><project.Visual /></div>
            </div>
            <div className={styles.about}>
              <div aria-live="polite">
                <h3 id="project-title">{project.title}</h3>
                <p className={shared.kind}>{project.kind}</p>
                <p className={shared.summary}>{project.summary}</p>
                <ul className={shared.scope}>{project.scope.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <div className={styles.controls}>
                <button type="button" aria-label="Proyecto anterior" onClick={() => step(-1)}><ArrowLeft aria-hidden="true" /></button>
                <button type="button" aria-label="Proyecto siguiente" onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
                <button type="button" aria-label="Cerrar" onClick={hide}><X aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
