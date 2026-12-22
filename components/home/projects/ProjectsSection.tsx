import type { ProjectsMessages } from "@/lib/projects";
import { newsreader } from "../newsreader";
import { Gallery } from "./Gallery";
import { Approvals } from "./screens/Approvals";
import { Assistant } from "./screens/Assistant";
import { FieldApp } from "./screens/FieldApp";
import { Integrations } from "./screens/Integrations";
import { Store } from "./screens/Store";
import styles from "./projects.module.css";

/* Las imágenes se componen en el servidor. El cliente recibe el resultado y
   solo decide cuál se abre. */
export function ProjectsSection({ projects }: { projects: ProjectsMessages }) {
  const { title, titleRest, previous, next, close, items } = projects;
  const { store, field, hub, approvals, assistant } = items;

  return (
    <section id="projects" aria-labelledby="projects-title" className={`${styles.section} ${newsreader.variable}`}>
      <h2 id="projects-title" className={styles.heading}>{title} <em>{titleRest}</em></h2>
      <Gallery
        labels={{ previous, next, close }}
        projects={[
          { id: "store", ...summaryOf(store), picture: <Store text={store.screen} /> },
          { id: "field", ...summaryOf(field), picture: <FieldApp text={field.screen} /> },
          { id: "hub", ...summaryOf(hub), picture: <Integrations text={hub.screen} /> },
          { id: "approvals", ...summaryOf(approvals), picture: <Approvals text={approvals.screen} /> },
          { id: "assistant", ...summaryOf(assistant), picture: <Assistant text={assistant.screen} /> },
        ]}
      />
    </section>
  );
}

/* Sin los textos de la imagen, que el cliente no necesita por separado. */
function summaryOf({ title, kind, summary, scope, alt }: ProjectsMessages["items"][keyof ProjectsMessages["items"]]) {
  return { title, kind, summary, scope, alt };
}
