import type { Lang } from "@/lib/detect-lang";
import { messages } from "@/lib/translations";
import { contactHref } from "@/lib/contact";
import { SinapsisCta } from "../../sinapsis/Sinapsis";

/* El mismo botón del hero, al terminar de leer un proyecto. */
export function ContactLink({ lang }: { lang: Lang }) {
  return <SinapsisCta label={messages[lang].hero.cta} href={contactHref(lang)} />;
}
