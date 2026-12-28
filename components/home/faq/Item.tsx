import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { faqId, type FaqKey, type FaqMessages } from "@/lib/faq";
import { Mark } from "./Mark";
import answers from "./answer.module.css";
import styles from "./faq.module.css";
import ports from "./port.module.css";
import questions from "./question.module.css";

type Props = { name: FaqKey; index: number; messages: FaqMessages };

/* Una pregunta y su respuesta. La primera llega abierta. */
export function Item({ name, index, messages: { items } }: Props) {
  const { before, question, lead, rest } = items[name];
  const id = faqId(name);

  return (
    <div className={styles.item} data-item={name} data-open={index ? undefined : ""} style={{ "--index": index } as CSSProperties}>
      <h3 id={id} className={questions.heading}>
        <Button className={questions.question} aria-controls={`${id}-answer`} data-question="">
          <span className={questions.text}>
            <span className={ports.port} data-port="" />
            {before && <><span className={questions.before}>{before}</span>{" "}</>}
            <span className={questions.asked}>{question.slice(0, -1)}<Mark id={id} /></span>
          </span>
        </Button>
      </h3>
      <div id={`${id}-answer`} className={answers.answer} data-answer="">
        <div className={answers.body}>
          <div data-copy="">
            <p className={answers.lead}>{lead}</p>
            <p className={answers.rest}>{rest}</p>
          </div>
          <div className={answers.slot} data-slot="" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
