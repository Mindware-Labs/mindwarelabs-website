import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PROJECT_SCREENS } from "@/lib/project-screens";
import { PROJECT_SLUGS, type ProjectsMessages } from "@/lib/projects";
import styles from "./gallery.module.css";

/* En escritorio, la capa de movimiento convierte la lista en un recorrido
   horizontal (`data-gallery`). Sin ella es una lista vertical. Para añadir un
   caso basta con sumarlo a lib/projects.ts y sus pantallas a
   lib/project-screens.ts. */
export function ProjectsSection({ projects, query }: { projects: ProjectsMessages; query: string }) {
  return (
    <section id="projects" data-gallery data-ground="gallery" data-matter="" aria-labelledby="projects-title" className={`page-root ${styles.section}`}>
      <div className={styles.view}>
        {[0, 1, 2].map((layer) => <div key={layer} aria-hidden="true" data-gallery-tint className={styles.tint} />)}
        <div data-gallery-track className={styles.track}>
          <div className={styles.intro}>
            <h2 id="projects-title" className="display" data-rise>{projects.heading}</h2>
            <p className="lead">{projects.intro}</p>
          </div>
          <ul className={styles.list}>
            {PROJECT_SLUGS.map((slug) => {
              const project = projects.items[slug];
              const { main, mobile } = PROJECT_SCREENS[slug];
              return (
                <li key={slug} data-gallery-item className={styles.item}>
                  <div className={`${styles.cover} ${styles[slug]}`}>
                    <Image src={main} alt={project.screens[0]} sizes="(width >= 48rem) 66vw, 180vw" quality={90} data-gallery-screen className={styles.screen} />
                    {mobile && <Image src={mobile} alt="" sizes="(width >= 56rem) 16vw, 40vw" quality={90} data-gallery-mobile className={styles.mobile} />}
                  </div>
                  <div className={styles.caption}>
                    <h3>
                      <Link href={`/projects/${slug}${query}`} prefetch={false} className={styles.link}>{project.title}</Link>
                    </h3>
                    <div>
                      <p className={styles.client}>{project.client}</p>
                      <p className={styles.summary}>{project.summary}</p>
                    </div>
                    <span aria-hidden="true" className={styles.go}><ArrowRight strokeWidth={1.6} /></span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
