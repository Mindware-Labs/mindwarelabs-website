import type { CSSProperties } from "react";
import type { Lang } from "@/lib/detect-lang";
import { faqKeys, faqMessages } from "@/lib/faq";
import { newsreader } from "../newsreader";
import heading from "../section-title.module.css";
import { Faq } from "./Faq";
import { Item } from "./Item";
import bridge from "./bridge/bridge.module.css";
import styles from "./faq.module.css";
import fiber from "./fiber.module.css";

/* Las preguntas y, sobre un relieve de partículas, la respuesta elegida. Todo
   el texto se compone en el servidor. */
export function FaqSection({ lang }: { lang: Lang }) {
  const messages = faqMessages[lang];

  return (
    <section
      id="faq"
      data-matter=""
      data-ground=""
      aria-labelledby="faq-title"
      className={`${styles.section} ${newsreader.variable}`}
      style={{ "--count": faqKeys.length } as CSSProperties}
    >
      <Faq className={styles.faq}>
        <h2 id="faq-title" data-exit tabIndex={-1} className={`${heading.title} ${styles.title}`}>{messages.title} <em>{messages.titleRest}</em></h2>
        {faqKeys.map((name, index) => <Item key={name} name={name} index={index} messages={messages} />)}
        <span className={fiber.fiber} data-fiber="" aria-hidden="true" />
        <canvas className={bridge.bridge} data-bridge="" aria-hidden="true" />
        <div className={styles.stage} data-stage="" aria-hidden="true" />
      </Faq>
    </section>
  );
}
