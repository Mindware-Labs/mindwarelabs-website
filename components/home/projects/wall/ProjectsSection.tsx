import type { CSSProperties } from "react";
import type { Lang } from "@/lib/detect-lang";
import { projectHref, projectRoutes, projectsMessages } from "@/lib/projects";
import { newsreader } from "../../newsreader";
import heading from "../../section-title.module.css";
import { TurnArrow } from "../controls/TurnArrow";
import { projectShots } from "../shots";
import { Note } from "./Note";
import { Panel } from "./Panel";
import { Rail } from "./Rail";
import { Wall } from "./Wall";
import leave from "./leave.module.css";
import notes from "./note.module.css";
import arrows from "./turn-arrows.module.css";
import styles from "./wall.module.css";

/* Las flechas del muro están ocultas: los proyectos pasan con el
   desplazamiento. Con `true` vuelven a mostrarse y a funcionar. */
const showArrows: boolean = false;

/* Un muro curvo de pantallas, un proyecto a la vez. Queda fijo mientras el
   desplazamiento recorre los proyectos. Todo el contenido se compone en el servidor. */
export function ProjectsSection({ lang, selected }: { lang: Lang; selected?: string }) {
  const { title, titleRest, browse, items, ...labels } = projectsMessages[lang];
  const wall = projectRoutes.map(({ key, slug, url }) => ({
    project: items[key], web: projectShots[key].web, close: projectShots[key].phone?.avif ?? projectShots[key].close, slug, url, href: projectHref(slug, lang),
  }));
  const match = projectRoutes.findIndex(({ slug }) => slug === selected);
  const initial = Math.max(0, match);

  return (
    <section
      id="projects"
      data-ground=""
      data-quiet=""
      data-matter=""
      aria-labelledby="projects-title"
      className={`${styles.section} ${newsreader.variable}`}
      style={{ "--count": wall.length } as CSSProperties}
    >
      <Wall initial={initial} returning={match >= 0}>
        <div className={styles.stage}>
          <h2 id="projects-title" tabIndex={-1} className={`${heading.title} ${styles.heading} ${leave.piece} ${leave.title}`}>{title} <em>{titleRest}</em></h2>
          <div className={`${styles.wall} ${leave.piece} ${leave.wall}`} data-wall="">
            <div className={styles.ring}>
              {wall.map(({ project, web, close }, index) => (
                <Panel key={project.title} index={index} initial={initial} eager={match === index} count={wall.length} alt={project.alt} web={web} close={close} />
              ))}
            </div>
          </div>
          {/* En el orden del teclado, primero se elige el proyecto y luego se abre. */}
          <div role="group" aria-label={browse} className={styles.controls}>
            {showArrows && <TurnArrow className={arrows.arrow} turn={-1} label={labels.previous} />}
            <Rail names={wall.map(({ project }) => project.title)} initial={initial} />
            {showArrows && <TurnArrow className={arrows.arrow} turn={1} label={labels.next} />}
          </div>
          <ul role="list" className={`${notes.notes} ${leave.piece}`}>
            {wall.map(({ project, slug, url, href }, index) => (
              <Note key={project.title} index={index} active={index === initial} slug={slug} href={href} project={project} url={url} labels={labels} />
            ))}
          </ul>
          <p aria-live="polite" className="sr-only" data-status="" />
        </div>
      </Wall>
    </section>
  );
}
