import { mountBrain } from "@/components/brain/brain";
import { mountContact } from "@/components/contact/contact";
import { Answers } from "@/components/faq/answers";
import { mountFooter } from "@/components/footer/footer";
import { mountNavigation } from "@/components/header/navigation/navigation";
import { mountReturn } from "@/components/header/return";
import { mountWall } from "@/components/projects/wall/wall";
import { mountSinapsis } from "@/components/ui/sinapsis/sinapsis";
import { afterPaint, landsBelow } from "./after-paint";
import { mountHomeLink } from "./home-link";
import { bindPassage } from "./passage/passage";
import { mountRehearsal } from "./rehearsal/rehearsal";

/* Da vida al HTML de la portada, que ya llegó completo. Cada pieza encuentra lo
   suyo por atributos `data-*` y pide su escena cuando hace falta. */
const find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

mountHomeLink(find<HTMLAnchorElement>("[data-home]"));
mountNavigation(find("[data-navigation]"));
mountReturn(find("[data-header]"));
for (const control of document.querySelectorAll<HTMLElement>("[data-sinapsis]")) mountSinapsis(control);
for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-passage]")) bindPassage(link);
mountBrain(find("[data-brain]"));

/* Lo que queda bajo la portada, en el orden en que aparece. */
const below = [
  () => mountWall(find("[data-track]")),
  /* Los navegadores que no conocen `(scripting)` se quedan con la hoja de estilos
     sin JavaScript, donde está todo abierto. No hay nada que hacer. */
  () => { if (matchMedia("(scripting: enabled)").matches) new Answers(find("[data-faq]")); },
  () => mountContact(find("[data-contact]")),
  () => mountFooter(find("[data-footer]")),
  mountRehearsal,
];
/* Si es lo primero que se va a ver, tiene que estar en su sitio antes de pintarse. */
if (landsBelow()) for (const mount of below) mount();
else afterPaint(below);
