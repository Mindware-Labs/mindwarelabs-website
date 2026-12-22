/* Capturas de los proyectos. Se generan con scripts/projects/assets.mjs. */
import centerQuestWeb from "@/public/media/projects/center-quest-web.avif";
import centerQuestWeb2x from "@/public/media/projects/center-quest-web@2x.avif";
import centerQuestWebWebp from "@/public/media/projects/center-quest-web.webp";
import manosWeb from "@/public/media/projects/manos-que-ayudan-web.avif";
import manosWeb2x from "@/public/media/projects/manos-que-ayudan-web@2x.avif";
import manosWebWebp from "@/public/media/projects/manos-que-ayudan-web.webp";
import manosPhone from "@/public/media/projects/manos-que-ayudan-phone.avif";
import manosPhone2x from "@/public/media/projects/manos-que-ayudan-phone@2x.avif";
import manosPhoneWebp from "@/public/media/projects/manos-que-ayudan-phone.webp";
import fdiWeb from "@/public/media/projects/fdi-web.avif";
import fdiWeb2x from "@/public/media/projects/fdi-web@2x.avif";
import fdiWebWebp from "@/public/media/projects/fdi-web.webp";
import fdiPhone from "@/public/media/projects/fdi-phone.avif";
import fdiPhone2x from "@/public/media/projects/fdi-phone@2x.avif";
import fdiPhoneWebp from "@/public/media/projects/fdi-phone.webp";
import operationsWeb from "@/public/media/projects/operaciones-web.avif";
import operationsWeb2x from "@/public/media/projects/operaciones-web@2x.avif";
import operationsWebWebp from "@/public/media/projects/operaciones-web.webp";
import requestsWeb from "@/public/media/projects/solicitudes-web.avif";
import requestsWeb2x from "@/public/media/projects/solicitudes-web@2x.avif";
import requestsWebWebp from "@/public/media/projects/solicitudes-web.webp";
import requestsPhone from "@/public/media/projects/solicitudes-phone.avif";
import requestsPhone2x from "@/public/media/projects/solicitudes-phone@2x.avif";
import requestsPhoneWebp from "@/public/media/projects/solicitudes-phone.webp";
import type { Shot } from "./Showcase";

export const shots = {
  centerQuestWeb: { avif: centerQuestWeb, avif2x: centerQuestWeb2x, webp: centerQuestWebWebp },
  manosWeb: { avif: manosWeb, avif2x: manosWeb2x, webp: manosWebWebp },
  manosPhone: { avif: manosPhone, avif2x: manosPhone2x, webp: manosPhoneWebp },
  fdiWeb: { avif: fdiWeb, avif2x: fdiWeb2x, webp: fdiWebWebp },
  fdiPhone: { avif: fdiPhone, avif2x: fdiPhone2x, webp: fdiPhoneWebp },
  operationsWeb: { avif: operationsWeb, avif2x: operationsWeb2x, webp: operationsWebWebp },
  requestsWeb: { avif: requestsWeb, avif2x: requestsWeb2x, webp: requestsWebWebp },
  requestsPhone: { avif: requestsPhone, avif2x: requestsPhone2x, webp: requestsPhoneWebp },
} satisfies Record<string, Shot>;
