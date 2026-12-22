import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PROJECT_SLUGS, type ProjectsMessages } from "@/lib/projects";
import { ProjectDiagram } from "./ProjectDiagram";
import styles from "./projects.module.css";

export function ProjectsSection({ projects, query }: { projects: ProjectsMessages; query: string }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className={`home-hero ${styles.root} ${styles.section}`}>
      <div className={styles.frame}>
        <div className={styles.intro}>
          <h2 id="projects-title" className={styles.heading}>{projects.heading}</h2>
          <p className={styles.lead}>{projects.intro}</p>
        </div>
        <ul className={styles.list}>
          {PROJECT_SLUGS.map((slug) => {
            const project = projects.items[slug];
            return (
              <li key={slug} className={styles.item}>
                <div className={styles.itemText}>
                  <p className={styles.client}>{project.client}</p>
                  <h3 className={styles.itemTitle}>
                    {/* El enlace cubre toda la fila; su nombre es el título. */}
                    <Link href={`/projects/${slug}${query}`} prefetch={false} className={styles.itemLink}>
                      {project.title}
                    </Link>
                  </h3>
                  <p className={styles.summary}>{project.summary}</p>
                  <span aria-hidden="true" className={styles.view}>
                    {projects.view}
                    <ArrowRight strokeWidth={1.8} />
                  </span>
                </div>
                <div className={styles.panel}>
                  <ProjectDiagram slug={slug} diagram={project.diagram} decorative />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
