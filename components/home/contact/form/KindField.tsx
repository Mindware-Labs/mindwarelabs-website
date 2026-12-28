import { BriefcaseBusiness, Building2, Check, Rocket } from "lucide-react";
import { contactKinds, type ContactMessages } from "@/lib/contact";
import styles from "./field.module.css";
import impulse from "../../impulse.module.css";
import kind from "./kind.module.css";

type Props = { label: string; options: ContactMessages["kinds"]; error?: string; ready: boolean; busy: boolean };

const icons = { company: Building2, venture: Rocket, independent: BriefcaseBusiness };

/* Quién escribe: tres opciones que se reparten la línea de un campo. */
export function KindField({ label, options, error, ready, busy }: Props) {
  return (
    <div
      role="radiogroup"
      aria-labelledby="contact-kind"
      aria-required
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? "contact-kind-error" : undefined}
      className={`${styles.field} ${kind.kind}`}
      data-ready={ready ? "" : undefined}
      data-invalid={error ? "" : undefined}
    >
      <span id="contact-kind" className={styles.label}>{label}</span>
      <span className={kind.options}>
        {contactKinds.map((value) => {
          const Icon = icons[value];
          return (
            <label key={value} className={`${kind.option} ${impulse.choice}`}>
              <input type="radio" name="kind" value={value} disabled={busy} />{options[value]}
              <span aria-hidden="true" className={kind.icon}><Icon /><Check /></span>
              <span aria-hidden="true" className={`${styles.line} ${impulse.line} ${kind.line}`} />
            </label>
          );
        })}
      </span>
      <p id="contact-kind-error" aria-live="polite" className={`${styles.error} ${kind.hint}`}>{error}</p>
    </div>
  );
}
