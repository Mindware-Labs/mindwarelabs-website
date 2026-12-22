"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { projects } from "../projects";
import shared from "../shared.module.css";
import styles from "./tour.module.css";

const LAST = projects.length - 1;

/* Recorrido: la escena queda fija y el desplazamiento pasa de un proyecto al
   siguiente. En pantallas estrechas es una lista normal. */
export function Tour() {
  const track = useRef<HTMLElement>(null);
  const [{ active, previous }, setStep] = useState({ active: 0, previous: 0 });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let request = 0;
    const measure = () => {
      request = 0;
      const { top, height } = element.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
      element.style.setProperty("--progress", progress.toFixed(4));
      const next = Math.round(progress * LAST);
      setStep((step) => step.active === next ? step : { active: next, previous: step.active });
    };
    const schedule = () => { request ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const goTo = (index: number) => {
    const element = track.current;
    if (!element) return;
    const start = element.getBoundingClientRect().top + window.scrollY;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: start + (element.offsetHeight - window.innerHeight) * index / LAST, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section ref={track} id="proyectos" aria-labelledby="projects-title" className={`${shared.section} ${styles.track}`}>
      <div className={styles.sticky}>
        <div className={`${shared.frame} ${styles.layout}`}>
          <div className={styles.text}>
            <h2 id="projects-title" className={shared.heading}>Proyectos, <em>de&nbsp;cerca.</em></h2>
            <ol className={styles.list}>
              {projects.map(({ id, title, kind, summary, scope, alt, Visual }, index) => (
                <li key={id} data-active={index === active || undefined}>
                  <h3>
                    <button type="button" aria-current={index === active ? "step" : undefined} onClick={() => goTo(index)}>{title}</button>
                    <span className={styles.plainTitle}>{title}</span>
                  </h3>
                  <div className={styles.fold}>
                    <div>
                      <p className={shared.kind}>{kind}</p>
                      <p className={shared.summary}>{summary}</p>
                      <ul className={shared.scope}>{scope.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  </div>
                  <div className={styles.inline} role="img" aria-label={alt}><Visual /></div>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.stage} role="img" aria-label={projects[active].alt}>
            {projects.map(({ id, Visual }, index) => {
              const shown = index === active || index === previous;
              return shown ? (
                <div
                  key={id}
                  className={`${styles.pane} ${index === active ? shared.reveal : ""}`}
                  style={{ zIndex: index === active ? 1 : 0 } as CSSProperties}
                >
                  <Visual />
                </div>
              ) : null;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
