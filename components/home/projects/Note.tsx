import { ArrowUpRight, Maximize } from "lucide-react";
import type { CSSProperties } from "react";
import { projectRoutes, type Project, type ProjectsMessages } from "@/lib/projects";
import actions from "./actions.module.css";
import styles from "./projects.module.css";

type Labels = Pick<ProjectsMessages, "visit" | "newTab">;

export function Visit({ title, url, labels }: { title: string; url: string; labels: Labels }) {
  return (
    <a className={actions.pill} href={url} target="_blank" rel="noopener">
      <span className={actions.face}>
        {labels.visit}
        <span className="sr-only"> {title} ({labels.newTab})</span>
        <span className={actions.external} aria-hidden="true">
          <ArrowUpRight />
          <ArrowUpRight />
        </span>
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
        <a href={href} className={`${actions.pill} ${actions.more}`} data-slug={projectRoutes[index].slug} data-open={index}>
          <span className={actions.face}>
            {labels.details}
            <span className="sr-only"> {title}</span>
            <span className={actions.expand} aria-hidden="true">
              <Maximize size={17} />
            </span>
          </span>
        </a>
        {url && <Visit title={title} url={url} labels={labels} />}
      </div>
    </li>
  );
}
