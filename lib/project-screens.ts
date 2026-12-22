import type { StaticImageData } from "next/image";
import type { ProjectSlug } from "./projects";
import quality1 from "@/public/media/projects/screens/quality-operations-1.webp";
import quality2 from "@/public/media/projects/screens/quality-operations-2.webp";
import qualityMobile from "@/public/media/projects/screens/quality-operations-m.webp";
import property1 from "@/public/media/projects/screens/property-portal-1.webp";
import property2 from "@/public/media/projects/screens/property-portal-2.webp";
import support1 from "@/public/media/projects/screens/support-center-1.webp";
import support2 from "@/public/media/projects/screens/support-center-2.webp";
import site1 from "@/public/media/projects/screens/corporate-site-1.webp";
import site2 from "@/public/media/projects/screens/corporate-site-2.webp";
import siteMobile from "@/public/media/projects/screens/corporate-site-m.webp";

/* Interfaces de cada sistema, capturadas con datos de muestra y sin la marca
   del cliente. El texto alternativo está en lib/projects.ts (`screens`). */
export const PROJECT_SCREENS: Record<ProjectSlug, { main: StaticImageData; second: StaticImageData; mobile?: StaticImageData }> = {
  "quality-operations": { main: quality1, second: quality2, mobile: qualityMobile },
  "property-portal": { main: property1, second: property2 },
  "support-center": { main: support1, second: support2 },
  "corporate-site": { main: site1, second: site2, mobile: siteMobile },
};
