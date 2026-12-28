import type { Lang } from "../detect-lang";
import { en } from "./en";
import { es } from "./es";
import type { ProjectsMessages } from "./types";

export { projectHref, projectRoutes, wallHref, type ProjectKey } from "./routes";
export type { Project, ProjectsMessages } from "./types";

/* Proyectos en producción. Cada función descrita está comprobada en su sitio
   o en su código. Sin cifras ni resultados que no se puedan verificar. */
export const projectsMessages: Record<Lang, ProjectsMessages> = { en, es };
