import type { CSSProperties } from "react";
import { projectRoutes, type Project, type ProjectsMessages } from "@/lib/projects";
import { Arrow } from "./TurnArrow";
import actions from "./actions.module.css";
import styles from "./projects.module.css";
import turn from "./turn.module.css";

type Labels = Pick<ProjectsMessages, "visit" | "newTab">;

const pill = `${turn.control} ${actions.pill}`;
const face = `${turn.plate} ${actions.face}`;
const ink = `${turn.ink} ${actions.ink}`;

/* Cuatro esquinas alrededor del origen. Forman un marco apaisado, como las capturas. */
const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
  .map(([x, y]) => `M${x * 4.7} ${y * 5.7}h${x * 1.5}q${x * 2.1} 0 ${x * 2.1} ${y * -2.1}v${y * -1.3}`)
  .join("");

/* La etiqueta y la flecha se repiten en blanco dentro de la tinta. Al avanzar,
   el color cambia justo en su borde. */
export function Visit({ title, url, labels }: { title: string; url: string; labels: Labels }) {
  const label = <>{labels.visit}<span className={actions.external}><Arrow /></span></>;
  return (
    <a className={pill} href={url} target="_blank" rel="noopener">
      <span className={face}>
        {label}
        <span className="sr-only"> {title} ({labels.newTab})</span>
        <span className={ink} aria-hidden="true">{label}</span>
      </span>
    </a>
  );
}

/* Bajo el panel solo va lo necesario para reconocer el proyecto. */
export function Note({ index, href, active, project: { title, kind }, url, labels }: {
  index: number;
  href: string;
  active: boolean;
  project: Project;
  /* Sin dirección, el proyecto es un sistema interno. */
  url?: string;
  labels: Labels & Pick<ProjectsMessages, "details">;
}) {
  return (
    <li
      className={styles.note}
      data-note={index}
      data-active={active ? "" : undefined}
      style={{ "--i": index } as CSSProperties}
    >
      <h3>{title}</h3>
      <p className={styles.kind}>{kind}</p>
      <div className={actions.row}>
        <a href={href} className={`${pill} ${actions.more}`} data-slug={projectRoutes[index].slug} data-open={index}>
          <span className={face}>
            {labels.details}
            <span className="sr-only"> {title}</span>
            <span className={ink} aria-hidden="true">{labels.details}</span>
            <span className={actions.chip} aria-hidden="true">
              <svg viewBox="-12 -12 24 24" className={actions.frame} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path className={actions.corners} d={corners} vectorEffect="non-scaling-stroke" />
                <path className={actions.next} d={corners} vectorEffect="non-scaling-stroke" />
                <path className={actions.node} d="M0 0h.01" strokeWidth="3.9" />
              </svg>
            </span>
          </span>
        </a>
        {url && <Visit title={title} url={url} labels={labels} />}
      </div>
    </li>
  );
}
