import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PROJECT_SLUGS, type ProjectSlug, type ProjectsMessages } from "@/lib/projects";
import { ProjectDiagram } from "./ProjectDiagram";
import styles from "./projects.module.css";

export function ProjectDetail({ slug, projects, query }: {
  slug: ProjectSlug;
  projects: ProjectsMessages;
  query: string;
}) {
  const project = projects.items[slug];
  const nextSlug = PROJECT_SLUGS[(PROJECT_SLUGS.indexOf(slug) + 1) % PROJECT_SLUGS.length];

  return (
    <article className={`home-hero ${styles.root} ${styles.detail}`}>
      <div className={styles.frame}>
        <Link href={`/${query}#projects`} prefetch={false} className={styles.back}>
          <ArrowLeft aria-hidden="true" strokeWidth={1.8} />
          {projects.back}
        </Link>

        <header className={styles.detailHeader}>
          <p className={styles.client}>{project.client}</p>
          <h1 className={styles.detailTitle}>{project.title}</h1>
          <p className={styles.lead}>{project.summary}</p>
        </header>

        <figure className={styles.figure}>
          <div className={styles.panel}>
            <ProjectDiagram slug={slug} diagram={project.diagram} />
          </div>
          <figcaption>{projects.diagramNote}</figcaption>
        </figure>

        <section className={styles.block}>
          <h2>{projects.problem}</h2>
          <p className={styles.prose}>{project.problem}</p>
        </section>

        <section className={styles.block}>
          <h2>{projects.built}</h2>
          <ul className={styles.features}>
            {project.built.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.block}>
          <h2>{projects.outcome}</h2>
          <p className={styles.prose}>{project.outcome}</p>
        </section>

        <section className={styles.block}>
          <h2>{projects.stack}</h2>
          <p className={styles.prose}>{project.stack.join(", ")}</p>
        </section>

        <Link href={`/projects/${nextSlug}${query}`} prefetch={false} className={styles.next}>
          <span>{projects.next}</span>
          <strong>
            {projects.items[nextSlug].title}
            <ArrowRight aria-hidden="true" strokeWidth={1.6} />
          </strong>
        </Link>
      </div>
    </article>
  );
}
