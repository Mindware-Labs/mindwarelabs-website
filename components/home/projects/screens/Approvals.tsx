import { Check } from "lucide-react";
import type { ProjectsMessages } from "@/lib/projects";
import { Scene } from "./Scene";
import styles from "./screens.module.css";

const states = ["done", "done", "now", "next"];

type Text = ProjectsMessages["items"]["approvals"]["screen"];

export function Approvals({ text }: { text: Text }) {
  return (
    <Scene ground={styles.plum}>
      <div className={styles.invoice}>
        <h4>{text.invoice}</h4>
        <small>{text.supplier}</small>
        <dl>
          <div data-read><dt>{text.order[0]}</dt><dd>{text.order[1]}</dd></div>
          {text.lines.map(([name, price]) => <div key={name}><dt>{name}</dt><dd>{price}</dd></div>)}
          <div data-read data-total><dt>{text.total}</dt><dd>$570</dd></div>
        </dl>
      </div>
      <div className={`${styles.window} ${styles.flow}`}>
        <ol>
          {text.steps.map(([title, detail], i) => (
            <li key={title} data-state={states[i]}>
              <span>{states[i] === "done" ? <Check /> : null}</span>
              <div>
                <p>{title}</p>
                <small>{detail}</small>
                {states[i] === "now" ? <em><b>{text.approve}</b><i>{text.sendBack}</i></em> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  );
}
