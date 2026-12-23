/* Capturas de los proyectos. Se generan con scripts/projects/assets.mjs. */
import centerQuestWeb960 from "@/public/media/projects/center-quest-web-960.avif";
import centerQuestWeb1280 from "@/public/media/projects/center-quest-web-1280.avif";
import centerQuestWeb1680 from "@/public/media/projects/center-quest-web-1680.avif";
import centerQuestWeb2200 from "@/public/media/projects/center-quest-web-2200.avif";
import centerQuestWeb2880 from "@/public/media/projects/center-quest-web-2880.avif";
import centerQuestWeb3840 from "@/public/media/projects/center-quest-web-3840.avif";
import centerQuestWebWebp from "@/public/media/projects/center-quest-web.webp";
import manosWeb960 from "@/public/media/projects/manos-que-ayudan-web-960.avif";
import manosWeb1280 from "@/public/media/projects/manos-que-ayudan-web-1280.avif";
import manosWeb1680 from "@/public/media/projects/manos-que-ayudan-web-1680.avif";
import manosWeb2200 from "@/public/media/projects/manos-que-ayudan-web-2200.avif";
import manosWeb2880 from "@/public/media/projects/manos-que-ayudan-web-2880.avif";
import manosWeb3840 from "@/public/media/projects/manos-que-ayudan-web-3840.avif";
import manosWebWebp from "@/public/media/projects/manos-que-ayudan-web.webp";
import manosPhone from "@/public/media/projects/manos-que-ayudan-phone.avif";
import manosPhone2x from "@/public/media/projects/manos-que-ayudan-phone@2x.avif";
import manosPhoneWebp from "@/public/media/projects/manos-que-ayudan-phone.webp";
import fdiWeb960 from "@/public/media/projects/fdi-web-960.avif";
import fdiWeb1280 from "@/public/media/projects/fdi-web-1280.avif";
import fdiWeb1680 from "@/public/media/projects/fdi-web-1680.avif";
import fdiWeb2200 from "@/public/media/projects/fdi-web-2200.avif";
import fdiWeb2880 from "@/public/media/projects/fdi-web-2880.avif";
import fdiWeb3840 from "@/public/media/projects/fdi-web-3840.avif";
import fdiWebWebp from "@/public/media/projects/fdi-web.webp";
import fdiPhone from "@/public/media/projects/fdi-phone.avif";
import fdiPhone2x from "@/public/media/projects/fdi-phone@2x.avif";
import fdiPhoneWebp from "@/public/media/projects/fdi-phone.webp";
import operationsWeb960 from "@/public/media/projects/operaciones-web-960.avif";
import operationsWeb1280 from "@/public/media/projects/operaciones-web-1280.avif";
import operationsWeb1680 from "@/public/media/projects/operaciones-web-1680.avif";
import operationsWeb2200 from "@/public/media/projects/operaciones-web-2200.avif";
import operationsWeb2880 from "@/public/media/projects/operaciones-web-2880.avif";
import operationsWeb3840 from "@/public/media/projects/operaciones-web-3840.avif";
import operationsWebWebp from "@/public/media/projects/operaciones-web.webp";
import requestsWeb960 from "@/public/media/projects/solicitudes-web-960.avif";
import requestsWeb1280 from "@/public/media/projects/solicitudes-web-1280.avif";
import requestsWeb1680 from "@/public/media/projects/solicitudes-web-1680.avif";
import requestsWeb2200 from "@/public/media/projects/solicitudes-web-2200.avif";
import requestsWeb2880 from "@/public/media/projects/solicitudes-web-2880.avif";
import requestsWeb3840 from "@/public/media/projects/solicitudes-web-3840.avif";
import requestsWebWebp from "@/public/media/projects/solicitudes-web.webp";
import requestsPhone from "@/public/media/projects/solicitudes-phone.avif";
import requestsPhone2x from "@/public/media/projects/solicitudes-phone@2x.avif";
import requestsPhoneWebp from "@/public/media/projects/solicitudes-phone.webp";
import type { ProjectKey } from "@/lib/projects";
import type { Shot } from "./Capture";

/* El muro y el artículo piden el mismo archivo para no descargarlo dos veces.
   El ancho supera al del panel: así queda nítido en cualquier densidad. */
export const webSizes = "(width >= 60rem) 80vw, 100vw";

const shots = {
  centerQuestWeb: {
    avif: { 960: centerQuestWeb960, 1280: centerQuestWeb1280, 1680: centerQuestWeb1680, 2200: centerQuestWeb2200, 2880: centerQuestWeb2880, 3840: centerQuestWeb3840 },
    webp: centerQuestWebWebp,
  },
  manosWeb: {
    avif: { 960: manosWeb960, 1280: manosWeb1280, 1680: manosWeb1680, 2200: manosWeb2200, 2880: manosWeb2880, 3840: manosWeb3840 },
    webp: manosWebWebp,
  },
  manosPhone: { avif: { 260: manosPhone, 520: manosPhone2x }, webp: manosPhoneWebp },
  fdiWeb: {
    avif: { 960: fdiWeb960, 1280: fdiWeb1280, 1680: fdiWeb1680, 2200: fdiWeb2200, 2880: fdiWeb2880, 3840: fdiWeb3840 },
    webp: fdiWebWebp,
  },
  fdiPhone: { avif: { 260: fdiPhone, 520: fdiPhone2x }, webp: fdiPhoneWebp },
  operationsWeb: {
    avif: { 960: operationsWeb960, 1280: operationsWeb1280, 1680: operationsWeb1680, 2200: operationsWeb2200, 2880: operationsWeb2880, 3840: operationsWeb3840 },
    webp: operationsWebWebp,
  },
  requestsWeb: {
    avif: { 960: requestsWeb960, 1280: requestsWeb1280, 1680: requestsWeb1680, 2200: requestsWeb2200, 2880: requestsWeb2880, 3840: requestsWeb3840 },
    webp: requestsWebWebp,
  },
  requestsPhone: { avif: { 260: requestsPhone, 520: requestsPhone2x }, webp: requestsPhoneWebp },
} satisfies Record<string, Shot>;

export const projectShots: Record<ProjectKey, { web: Shot; phone?: Shot }> = {
  centerQuest: { web: shots.centerQuestWeb },
  manosQueAyudan: { web: shots.manosWeb, phone: shots.manosPhone },
  fdi: { web: shots.fdiWeb, phone: shots.fdiPhone },
  operations: { web: shots.operationsWeb },
  requests: { web: shots.requestsWeb, phone: shots.requestsPhone },
};
