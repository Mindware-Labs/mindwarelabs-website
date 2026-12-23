import type { Lang } from "@/lib/detect-lang";
import { projectHref, projectRoutes, projectsMessages } from "@/lib/projects";
import { newsreader } from "../../newsreader";
import { TurnArrow } from "../controls/TurnArrow";
import { projectShots } from "../shots";
import { Note } from "./Note";
import { Panel } from "./Panel";
import { Rail } from "./Rail";
import { Wall } from "./Wall";
import notes from "./note.module.css";
import styles from "./wall.module.css";

/* Un muro curvo de pantallas, un proyecto a la vez. Ocupa una sola pantalla y
   no retiene el desplazamiento. Todo el contenido se compone en el servidor. */
export function ProjectsSection({ lang, selected }: { lang: Lang; selected?: string }) {
  const { title, titleRest, browse, items, ...labels } = projectsMessages[lang];
  const wall = projectRoutes.map(({ key, slug, url }) => ({
    project: items[key], web: projectShots[key].web, slug, url, href: projectHref(slug, lang),
  }));
  const match = projectRoutes.findIndex(({ slug }) => slug === selected);
  const initial = Math.max(0, match);

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className={`${styles.section} ${newsreader.variable}`}
    >
      <Wall initial={initial} returning={match >= 0}>
        <div className={styles.stage}>
          <h2 id="projects-title" className={styles.heading}>{title} <em>{titleRest}</em></h2>
          <div className={styles.wall} data-wall="">
            <div className={styles.ring}>
              {wall.map(({ project, web }, index) => (
                <Panel key={project.title} index={index} initial={initial} eager={match === index} count={wall.length} alt={project.alt} web={web} />
              ))}
            </div>
          </div>
          <ul role="list" className={notes.notes}>
            {wall.map(({ project, slug, url, href }, index) => (
              <Note key={project.title} index={index} active={index === initial} slug={slug} href={href} project={project} url={url} labels={labels} />
            ))}
          </ul>
          <div role="group" aria-label={browse} className={styles.controls}>
            <TurnArrow className={styles.arrow} turn={-1} label={labels.previous} />
            <Rail names={wall.map(({ project }) => project.title)} initial={initial} />
            <TurnArrow className={styles.arrow} turn={1} label={labels.next} />
          </div>
          <p aria-live="polite" className="sr-only" data-status="" />
        </div>
      </Wall>
    </section>
  );
}
