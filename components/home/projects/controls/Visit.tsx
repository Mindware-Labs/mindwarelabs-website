import type { ProjectsMessages } from "@/lib/projects";
import { Arrow } from "./Arrow";
import { Pill } from "./Pill";
import styles from "./pill.module.css";

type Props = { title: string; url: string; labels: Pick<ProjectsMessages, "visit" | "newTab"> };

export function Visit({ title, url, labels }: Props) {
  return (
    <Pill href={url} target="_blank" rel="noopener" hint={`${title} (${labels.newTab})`}>
      {labels.visit}<span className={styles.external}><Arrow /></span>
    </Pill>
  );
}
