import type { ProjectsMessages } from "@/lib/projects";
import { newsreader } from "../newsreader";
import { Gallery } from "./Gallery";
import { Showcase } from "./Showcase";
import { shots } from "./shots";
import styles from "./projects.module.css";

/* Las imágenes se componen en el servidor. El cliente recibe el resultado y
   solo decide cuál se abre. */
export function ProjectsSection({ projects }: { projects: ProjectsMessages }) {
  const { title, titleRest, items, ...labels } = projects;

  return (
    <section id="projects" aria-labelledby="projects-title" className={`${styles.section} ${newsreader.variable}`}>
      <Gallery
        labels={labels}
        projects={[
          {
            id: "center-quest",
            ...items.centerQuest,
            url: "https://www.cquest.do/",
            picture: (
              <Showcase
                ground="plum"
                dark
                address="cquest.do"
                web={shots.centerQuestWeb}
              />
            ),
          },
          {
            id: "manos-que-ayudan",
            ...items.manosQueAyudan,
            url: "https://fundacionmanosqueayudan.org/",
            picture: (
              <Showcase
                ground="mist"
                address="fundacionmanosqueayudan.org"
                web={shots.manosWeb}
                phone={shots.manosPhone}
              />
            ),
          },
          {
            id: "fdi",
            ...items.fdi,
            url: "https://www.fdi.com.do/",
            picture: (
              <Showcase
                ground="mist"
                address="fdi.com.do"
                web={shots.fdiWeb}
                phone={shots.fdiPhone}
              />
            ),
          },
          {
            id: "operations",
            ...items.operations,
            picture: <Showcase ground="deep" web={shots.operationsWeb} />,
          },
          {
            id: "requests",
            ...items.requests,
            picture: (
              <Showcase
                ground="plum"
                web={shots.requestsWeb}
                phone={shots.requestsPhone}
              />
            ),
          },
        ]}
      >
        <svg className={styles.wave} aria-hidden="true" viewBox="0 0 760 180" fill="none">
          {Array.from({ length: 30 }, (_, i) => (
            <path
              key={i}
              d={`M0 110 C220 ${-70 + i * 8} ${275 + i * 5} ${300 - i * 10} 536 ${95 - i * 2} S710 ${80 + i * 4} 760 80`}
              strokeDasharray={`0.1 ${(4 + i * 0.035).toFixed(2)}`}
              strokeWidth={(1.8 - i * 0.04).toFixed(2)}
            />
          ))}
        </svg>
        <h2 id="projects-title" className={styles.heading}>{title} <em>{titleRest}</em></h2>
      </Gallery>
    </section>
  );
}
