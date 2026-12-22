import { ArrowUp, FileText } from "lucide-react";
import type { ProjectsMessages } from "@/lib/projects";
import { Scene } from "./Scene";
import styles from "./screens.module.css";

type Text = ProjectsMessages["items"]["assistant"]["screen"];

export function Assistant({ text }: { text: Text }) {
  return (
    <Scene ground={styles.amethyst}>
      <div className={styles.contract}>
        <h4>{text.document}</h4>
        <s /><s /><s />
        <h5>{text.clause}</h5>
        <p><mark>{text.quote}</mark></p>
        <s /><s />
        <h5>{text.nextClause}</h5>
        <s /><s /><s /><s /><s />
      </div>
      <div className={`${styles.window} ${styles.chat}`}>
        <p className={styles.ask}>{text.question}</p>
        <p className={styles.reply}>{text.answer}</p>
        <span className={styles.source}><FileText />{text.source}</span>
        <div className={styles.prompt}>{text.prompt}<span><ArrowUp /></span></div>
      </div>
      <svg viewBox="0 0 64 40" className={styles.map}>
        <path className={styles.cite} pathLength={1} d="M26.4 17.6 C30.6 17.6 29.2 19.8 33.3 19.8" />
        <circle className={styles.citeEnd} cx="26.4" cy="17.6" r=".5" />
        <circle className={styles.citeEnd} cx="33.3" cy="19.8" r=".5" />
      </svg>
    </Scene>
  );
}
