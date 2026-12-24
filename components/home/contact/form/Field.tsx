import { Building2, Check, Mail, MessageSquareText, UserRound } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { ContactField } from "@/lib/contact";
import styles from "./field.module.css";
import impulse from "./impulse.module.css";
import status from "./status.module.css";
import { useGrow } from "./use-grow";

type Shell = {
  field: ContactField;
  label: string;
  /* Se lee junto a la etiqueta. */
  note?: string;
  error?: string;
  ready: boolean;
  children: ReactNode;
};

const icons = { name: UserRound, email: Mail, company: Building2, message: MessageSquareText };
const idOf = (field: ContactField) => `contact-${field}`;

/* Etiqueta, control, línea y aviso. El aviso tiene su sitio reservado: al
   aparecer no mueve nada. */
function Shell({ field, label, note, error, ready, children }: Shell) {
  const Icon = icons[field];
  return (
    <div className={styles.field} data-ready={ready ? "" : undefined} data-invalid={error ? "" : undefined}>
      <label htmlFor={idOf(field)}>{label}{note && <span className={styles.note}> · {note}</span>}</label>
      <span className={`${styles.box} ${impulse.box}`}>
        {children}
        <span aria-hidden="true" className={status.icon}><Icon /><Check /></span>
        <span aria-hidden="true" className={`${styles.line} ${impulse.line}`} />
      </span>
      <p id={`${idOf(field)}-error`} aria-live="polite" className={styles.error}>{error}</p>
    </div>
  );
}

const control = (field: ContactField, error?: string) => ({
  id: idOf(field),
  name: field,
  className: styles.control,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${idOf(field)}-error` : undefined,
});

type Common = Omit<Shell, "children">;

export function TextField({ field, label, note, error, ready, ...input }: Common & ComponentProps<"input">) {
  return (
    <Shell {...{ field, label, note, error, ready }}>
      <input {...input} {...control(field, error)} />
    </Shell>
  );
}

/* Empieza como los demás, con un renglón, y crece con lo escrito. */
export function MessageField({ field, label, note, error, ready, ...area }: Common & ComponentProps<"textarea">) {
  const grow = useGrow();
  return (
    <Shell {...{ field, label, note, error, ready }}>
      <textarea ref={grow} rows={1} {...area} {...control(field, error)} />
    </Shell>
  );
}
