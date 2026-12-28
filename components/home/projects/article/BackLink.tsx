import type { Lang } from "@/lib/detect-lang";
import { projectsMessages, wallHref } from "@/lib/projects";
import { Arrow } from "../controls/Arrow";
import surface from "../controls/control.module.css";
import styles from "./back.module.css";

export function BackLink({ lang, slug }: { lang: Lang; slug: string }) {
  return (
    <a href={wallHref(slug, lang)} data-return="" className={`${surface.control} ${styles.back}`}>
      <Arrow />{projectsMessages[lang].back}
    </a>
  );
}
