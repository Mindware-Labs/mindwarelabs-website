import { Plus } from "lucide-react";
import type { LandingMessages } from "@/lib/landing";
import styles from "./faq.module.css";

export function Faq({ faq }: { faq: LandingMessages["faq"] }) {
  return (
    <section id="faq" data-matter="" aria-labelledby="faq-title" className={`page-root ${styles.section}`}>
      <div className={`page-frame ${styles.layout}`}>
        <div className={styles.intro}>
          <h2 id="faq-title" className={styles.heading}>{faq.heading}</h2>
          <p className="lead">{faq.intro}</p>
        </div>
        <div>
          {faq.items.map(({ question, answer }, index) => (
            <details key={question} name="faq" open={index === 0} className={styles.item}>
              <summary>
                <h3>{question}</h3>
                <Plus aria-hidden="true" strokeWidth={1.5} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
