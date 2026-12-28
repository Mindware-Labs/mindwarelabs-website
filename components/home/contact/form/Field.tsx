import { Building2, Check, Mail, MessageSquareText, UserRound } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { ContactField } from "@/lib/contact";
import styles from "./field.module.css";
import impulse from "../../impulse.module.css";
import status from "./status.module.css";
import { useGrow } from "./use-grow";

/* Los que se escriben. La elección tiene su propio componente. */
type Written = Exclude<ContactField, "kind">;

type Shell = {
  field: Written;
  label: string;
  error?: string;
  ready: boolean;
  children: ReactNode;
};

const icons = { name: UserRound, email: Mail, company: Building2, message: MessageSquareText };
const idOf = (field: Written) => `contact-${field}`;

/* Etiqueta, control, línea y aviso. El aviso tiene su sitio reservado: al
   aparecer no mueve nada. */
function Shell({ field, label, error, ready, children }: Shell) {
  const Icon = icons[field];
  return (
    <div className={styles.field} data-ready={ready ? "" : undefined} data-invalid={error ? "" : undefined}>
      <label htmlFor={idOf(field)} className={styles.label}>{label}</label>
      <span className={`${styles.box} ${impulse.box}`}>
        {children}
        <span aria-hidden="true" className={status.icon}><Icon /><Check /></span>
        <span aria-hidden="true" className={`${styles.line} ${impulse.line}`} />
      </span>
      <p id={`${idOf(field)}-error`} aria-live="polite" className={styles.error}>{error}</p>
    </div>
  );
}

const control = (field: Written, error?: string) => ({
  id: idOf(field),
  name: field,
  className: styles.control,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${idOf(field)}-error` : undefined,
});

type Common = Omit<Shell, "children">;

export function TextField({ field, label, error, ready, ...input }: Common & ComponentProps<"input">) {
  return (
    <Shell {...{ field, label, error, ready }}>
      <input {...input} {...control(field, error)} />
    </Shell>
  );
}

/* Empieza como los demás, con un renglón, y crece con lo escrito. */
export function MessageField({ field, label, error, ready, ...area }: Common & ComponentProps<"textarea">) {
  const grow = useGrow();
  return (
    <Shell {...{ field, label, error, ready }}>
      <textarea ref={grow} rows={1} {...area} {...control(field, error)} />
    </Shell>
  );
}
