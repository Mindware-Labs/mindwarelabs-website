"use client";

import type { ContactField, ContactMessages } from "@/lib/contact";
import { CONTACT_LIMITS } from "@/lib/site";
import { Done } from "./Done";
import { MessageField, TextField } from "./Field";
import { KindField } from "./KindField";
import { Send } from "./Send";
import company from "./company.module.css";
import styles from "./form.module.css";
import { useContactForm } from "./use-contact-form";

type Props = { labels: Omit<ContactMessages, "title" | "titleRest" | "lead" | "direct" | "copy" | "copied">; privacyHref: string };

/* El formulario y la confirmación, que ocupa toda la sección. Se queda en la
   página después de irse: así puede despedirse. */
export function ContactForm({ labels, privacyHref }: Props) {
  const { form, stage, errors, ready, asksCompany, name, limited, listeners, restart } = useContactForm();
  const { fields, kind, kinds, send, sending, retry, thanks, again, done, detail, privacy, privacyLink } = labels;
  const busy = stage === "sending";
  const failed = limited ? labels.limited : labels.failed;
  const status = (key: ContactField) => ({
    error: errors.includes(key) ? labels.errors[key] : undefined,
    ready: ready.includes(key),
  });
  const field = (key: Exclude<ContactField, "kind">) => ({ field: key, ...fields[key], ...status(key), readOnly: busy });

  return (
    <>
      {/* Antes de que cargue el guion, `dialog` impide que el navegador envíe
          lo escrito por su cuenta y lo deje en la dirección. */}
      <form ref={form} method="dialog" noValidate data-stage={stage} inert={stage === "done"} aria-busy={busy} className={styles.form} {...listeners}>
        <KindField label={kind} options={kinds} {...status("kind")} busy={busy} />
        <div className={company.pair} data-company={asksCompany ? "" : undefined}>
          <TextField {...field("name")} required autoComplete="name" autoCapitalize="words" enterKeyHint="next" maxLength={CONTACT_LIMITS.name} />
          <div inert={!asksCompany} className={company.company}>
            <div className={company.slot}>
              <TextField {...field("company")} required autoComplete="organization" enterKeyHint="next" maxLength={CONTACT_LIMITS.company} />
            </div>
          </div>
        </div>
        <TextField {...field("email")} type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next" maxLength={CONTACT_LIMITS.email} />
        <MessageField {...field("message")} required maxLength={CONTACT_LIMITS.message} />
        <Send labels={{ open: send, sending, failed: retry }} stage={stage === "done" ? "sending" : stage} />
        <p className={styles.notice} data-failed={stage === "failed" ? "" : undefined}>
          {stage === "failed" ? failed : <>{privacy} <a href={privacyHref}>{privacyLink}</a></>}
        </p>
        <div aria-hidden="true" className={styles.trap}>
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <p role="status" className="sr-only">{busy ? sending : stage === "failed" ? failed : ""}</p>
      </form>
      {name && <Done open={stage === "done"} thanks={thanks.replace("{name}", name)} done={done} detail={detail} again={again} onAgain={restart} />}
    </>
  );
}
