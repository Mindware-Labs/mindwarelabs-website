import { Plus } from "lucide-react";
import type { Project, ProjectsMessages } from "@/lib/projects";
import styles from "./article.module.css";
import accordion from "./accordion.module.css";

type Props = { chapters: Project["chapters"]; labels: Pick<ProjectsMessages, "modules" | "role" | "limit"> };

/* Los módulos de un sistema: qué permite cada uno y hasta dónde llega. */
export function Modules({ chapters, labels }: Props) {
  return (
    <section className={`${styles.modules} ${accordion.accordion}`}>
      <h2>{labels.modules}</h2>
      {chapters.map(([name, text, limit], index) => (
        <details key={name} open={index === 0}>
          <summary>{name}<Plus aria-hidden="true" /></summary>
          <div className={accordion.body}>
            <dl>
              <div><dt>{labels.role}</dt><dd>{text}</dd></div>
              <div><dt>{labels.limit}</dt><dd>{limit}</dd></div>
            </dl>
          </div>
        </details>
      ))}
    </section>
  );
}
