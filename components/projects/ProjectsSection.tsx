import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PROJECT_SLUGS, type ProjectsMessages } from "@/lib/projects";
import styles from "./gallery.module.css";

/* En escritorio, la capa de movimiento convierte la lista en un recorrido
   horizontal (`data-gallery`). Sin ella es una lista vertical. Para añadir un
   caso basta con sumarlo a lib/projects.ts y su imagen a public/media. */
export function ProjectsSection({ projects, query }: { projects: ProjectsMessages; query: string }) {
  return (
    <section id="projects" data-gallery data-matter="" aria-labelledby="projects-title" className={`page-root ${styles.section}`}>
      <div className={styles.view}>
        <div data-gallery-track className={styles.track}>
          <div className={styles.intro}>
            <h2 id="projects-title" className="display" data-rise>{projects.heading}</h2>
            <p className="lead">{projects.intro}</p>
          </div>
          <ul className={styles.list}>
            {PROJECT_SLUGS.map((slug) => {
              const project = projects.items[slug];
              return (
                <li key={slug} className={styles.item}>
                  <div className={styles.cover}>
                    <Image src={`/media/projects/${slug}.jpg`} alt="" width={1920} height={1440} sizes="(width >= 56rem) 62vw, 92vw" data-gallery-image />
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
