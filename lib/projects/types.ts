import type { ProjectKey } from "./routes";

export type Project = {
  title: string;
  kind: string;
  summary: string;
  headline: string;
  introduction: string;
  chapters: readonly [name: string, text: string, limit?: string][];
  phoneCaption?: string;
  /* Descripción de la imagen para lectores de pantalla. */
  alt: string;
};

export type ProjectsMessages = {
  title: string;
  titleRest: string;
  /* Nombre del grupo de botones que elige el proyecto. */
  browse: string;
  details: string;
  previous: string;
  next: string;
  back: string;
  modules: string;
  role: string;
  limit: string;
  mobile: string;
  visit: string;
  newTab: string;
  /* Aviso de los sistemas internos, sin dirección pública. */
  internal: string;
  items: Record<ProjectKey, Project>;
};
