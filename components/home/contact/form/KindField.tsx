import { contactKinds, type ContactMessages } from "@/lib/contact";
import styles from "./field.module.css";
import impulse from "./impulse.module.css";
import kind from "./kind.module.css";

type Props = { label: string; options: ContactMessages["kinds"]; error?: string; ready: boolean; busy: boolean };

/* Quién escribe: tres opciones sobre la misma línea que los demás campos. */
export function KindField({ label, options, error, ready, busy }: Props) {
  return (
    <div
      role="radiogroup"
      aria-labelledby="contact-kind"
      aria-required
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? "contact-kind-error" : undefined}
      className={styles.field}
      data-ready={ready ? "" : undefined}
      data-invalid={error ? "" : undefined}
    >
      <span id="contact-kind" className={styles.label}>{label}</span>
      <span className={`${styles.box} ${impulse.box} ${kind.options}`}>
        {contactKinds.map((value) => (
          <label key={value} className={kind.option}>
            <input type="radio" name="kind" value={value} disabled={busy} />{options[value]}
          </label>
        ))}
        <span aria-hidden="true" className={`${styles.line} ${impulse.line}`} />
      </span>
      <p id="contact-kind-error" aria-live="polite" className={styles.error}>{error}</p>
    </div>
  );
}
