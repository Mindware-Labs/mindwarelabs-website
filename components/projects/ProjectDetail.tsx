import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PROJECT_SLUGS, type ProjectSlug, type ProjectsMessages } from "@/lib/projects";
import { SinapsisCta } from "@/components/home/sinapsis/Sinapsis";
import { PROJECT_SCREENS } from "@/lib/project-screens";
import { ProjectDiagram } from "./ProjectDiagram";
import styles from "./projects.module.css";

export function ProjectDetail({ slug, projects, query }: {
  slug: ProjectSlug;
  projects: ProjectsMessages;
  query: string;
}) {
  const project = projects.items[slug];
  const { main, second } = PROJECT_SCREENS[slug];
  const nextSlug = PROJECT_SLUGS[(PROJECT_SLUGS.indexOf(slug) + 1) % PROJECT_SLUGS.length];

  return (
    <article className={`home-hero ${styles.root} ${styles.detail}`}>
      <div className={styles.frame}>
        <Link href={`/${query}#projects`} prefetch={false} className={styles.back}>
          <ArrowLeft aria-hidden="true" strokeWidth={1.8} />
          {projects.back}
        </Link>

        <header className={styles.detailHeader}>
          <h1 className={styles.detailTitle}>{project.title}</h1>
          <p className={styles.client}>{project.client}</p>
          <p className={styles.lead}>{project.summary}</p>
        </header>

        <figure className={styles.figure}>
          <Image src={main} alt={project.screens[0]} sizes="(width >= 90rem) 76rem, (width >= 48rem) 92vw, 160vw" quality={90} loading="eager" fetchPriority="high" className={styles.screen} />
          <figcaption>{projects.screensNote}{slug === "property-portal" && ` ${projects.mapNote}`}</figcaption>
        </figure>

        <section className={styles.block}>
          <h2>{projects.problem}</h2>
          <p className={styles.prose}>{project.problem}</p>
        </section>

        <figure className={styles.figure}>
          <Image src={second} alt={project.screens[1]} sizes="(width >= 90rem) 76rem, (width >= 48rem) 92vw, 160vw" quality={90} className={styles.screen} />
        </figure>

        <figure className={styles.figure}>
          <div className={styles.panel}>
            <ProjectDiagram slug={slug} diagram={project.diagram} />
          </div>
          <figcaption>{projects.diagramNote}</figcaption>
        </figure>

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

        <div className={styles.talk}>
          <h2>{projects.talk}</h2>
          <SinapsisCta label={projects.cta} href={`/${query}#contact`} />
        </div>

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
