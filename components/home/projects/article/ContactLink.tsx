import { contactHref } from "@/lib/contact";
import type { Lang } from "@/lib/detect-lang";
import { messages } from "@/lib/translations";
import { Arrow } from "../controls/Arrow";
import surface from "../controls/control.module.css";
import styles from "./back.module.css";

/* La misma invitación del hero, al terminar de leer un proyecto. */
export function ContactLink({ lang }: { lang: Lang }) {
  return (
    <a href={contactHref(lang)} className={`${surface.control} ${styles.back}`}>
      {messages[lang].hero.cta}<Arrow />
    </a>
  );
}
