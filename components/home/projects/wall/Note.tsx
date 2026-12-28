import type { CSSProperties } from "react";
import type { Project, ProjectsMessages } from "@/lib/projects";
import { OpenDetails } from "../controls/OpenDetails";
import { Visit } from "../controls/Visit";
import styles from "./note.module.css";

type Props = {
  index: number;
  active: boolean;
  slug: string;
  href: string;
  project: Project;
  /* Sin dirección, el proyecto es un sistema interno. */
  url?: string;
  labels: Pick<ProjectsMessages, "details" | "visit" | "newTab">;
};

/* Bajo el panel solo va lo necesario para reconocer el proyecto. */
export function Note({ index, active, slug, href, project: { title, kind }, url, labels }: Props) {
  return (
    <li
      className={styles.note}
      data-note={index}
      data-active={active ? "" : undefined}
      style={{ "--i": index } as CSSProperties}
    >
      <h3>{title}</h3>
      <p className={styles.kind}>{kind}</p>
      <div className={styles.actions}>
        <OpenDetails index={index} slug={slug} href={href} title={title} label={labels.details} />
        {url && <Visit title={title} url={url} labels={labels} />}
      </div>
    </li>
  );
}
