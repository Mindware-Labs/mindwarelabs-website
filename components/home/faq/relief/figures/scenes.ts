import type { FaqKey } from "@/lib/faq";
import { errors, privacy, support } from "./care";
import { cost, time } from "./plan";
import { existing, projects } from "./product";
import type { Scene } from "./scene";

/* Una escena por respuesta. Las leen la página, que las coloca, y el worker, que
   construye sus cuerpos. */
export const scenes: Record<FaqKey, Scene> = { projects, existing, cost, time, privacy, errors, support };
