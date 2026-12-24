"use client";

import type { ContactField, ContactMessages } from "@/lib/contact";
import { contactMode } from "@/lib/contact/submit";
import { Done } from "./Done";
import { MessageField, TextField } from "./Field";
import { Send } from "./Send";
import styles from "./form.module.css";
import { useContactForm } from "./use-contact-form";

type Props = { labels: Omit<ContactMessages, "title" | "titleRest" | "lead" | "direct" | "copy" | "copied"> };

/* El formulario y la confirmación, que ocupa toda la sección. Se queda en la
   página después de irse: así puede despedirse. */
export function ContactForm({ labels }: Props) {
  const { form, stage, errors, ready, name, listeners, restart } = useContactForm();
  const { fields, optional, send, sending, retry, failed, thanks, again } = labels;
  const { notice, done, detail } = labels[contactMode];
  const busy = stage === "sending";
  const messages: Partial<Record<ContactField, string>> = labels.errors;
  const field = (key: ContactField) => ({
    field: key,
    ...fields[key],
    error: errors.includes(key) ? messages[key] : undefined,
    ready: ready.includes(key),
    readOnly: busy,
  });

  return (
    <>
      {/* Antes de que cargue el guion, `dialog` impide que el navegador envíe
          lo escrito por su cuenta y lo deje en la dirección. */}
      <form ref={form} method="dialog" noValidate data-stage={stage} inert={stage === "done"} aria-busy={busy} className={styles.form} {...listeners}>
        <TextField {...field("name")} required autoComplete="name" autoCapitalize="words" enterKeyHint="next" maxLength={80} />
        <TextField {...field("email")} type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next" maxLength={254} />
        <TextField {...field("company")} note={optional} autoComplete="organization" enterKeyHint="next" maxLength={120} />
        <MessageField {...field("message")} required maxLength={4000} />
        <Send labels={{ open: send, sending, failed: retry }} stage={stage === "done" ? "sending" : stage} />
        <p className={styles.notice} data-failed={stage === "failed" ? "" : undefined}>
          {stage === "failed" ? failed : notice}
        </p>
        <p role="status" className="sr-only">{busy ? sending : stage === "failed" ? failed : ""}</p>
      </form>
      {name && <Done open={stage === "done"} thanks={thanks.replace("{name}", name)} done={done} detail={detail} again={again} onAgain={restart} />}
    </>
  );
}
