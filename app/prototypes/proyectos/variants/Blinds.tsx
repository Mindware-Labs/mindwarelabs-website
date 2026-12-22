"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { projects } from "../projects";
import shared from "../shared.module.css";
import styles from "./blinds.module.css";

/* Persianas: los cinco proyectos comparten una pantalla. El elegido se abre y
   los demás se pliegan sin salir de la vista. */
export function Blinds() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { title, kind, summary, scope } = projects[active];

  const onKeyDown = (event: KeyboardEvent) => {
    const count = projects.length;
    const next = {
      ArrowRight: (active + 1) % count,
      ArrowDown: (active + 1) % count,
      ArrowLeft: (active - 1 + count) % count,
      ArrowUp: (active - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="proyectos" aria-labelledby="projects-title" className={`${shared.section} ${styles.section}`}>
      <div className={`${shared.frame} ${styles.layout}`}>
        <h2 id="projects-title" className={shared.heading}>Proyectos, <em>de&nbsp;cerca.</em></h2>
        <div role="tablist" aria-label="Proyectos" className={styles.blinds} onKeyDown={onKeyDown}>
          {projects.map(({ id, title: name, Visual }, index) => (
            <button
              key={id}
              ref={(element) => { tabs.current[index] = element; }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-label={name}
              aria-selected={index === active}
              aria-controls="project-panel"
              tabIndex={index === active ? 0 : -1}
              className={styles.blind}
              data-project={id}
              onClick={() => setActive(index)}
            >
              <span className={styles.picture}><Visual /></span>
              <span aria-hidden="true" className={styles.spine}><span>{name}</span></span>
            </button>
          ))}
        </div>
        <div role="tabpanel" id="project-panel" aria-labelledby={`tab-${projects[active].id}`} className={styles.panel}>
          <div key={active} className={styles.details}>
            <h3>{title}<span className={shared.kind}>{kind}</span></h3>
            <p className={shared.summary}>{summary}</p>
            <ul className={shared.scope}>{scope.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
