"use client";

import { ArrowRight, Check } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { type ContactField, type ContactState, sendContact } from "@/app/actions";
import type { LandingMessages } from "@/lib/landing";
import { CONTACT_EMAIL, CONTACT_LIMITS } from "@/lib/site";
import styles from "./contact.module.css";

const INITIAL: ContactState = { status: "idle", errors: {}, values: { name: "", email: "", company: "", message: "" } };

export function ContactForm({ contact, query }: { contact: LandingMessages["contact"]; query: string }) {
  const [state, action, pending] = useActionState(sendContact, INITIAL);
  const formRef = useRef<HTMLFormElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);

  /* El foco va al primer error o al aviso, para teclado y lector de pantalla. */
  useEffect(() => {
    if (state.status === "invalid") formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    if (state.status === "sent" || state.status === "failed") noticeRef.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={noticeRef} tabIndex={-1} role="status" className={styles.sent}>
        <Check aria-hidden="true" strokeWidth={1.5} />
        <h3>{contact.sent}</h3>
        <p>{contact.sentText}</p>
      </div>
    );
  }

  const invalid = (field: ContactField) => state.errors[field]
    ? { "aria-invalid": true, "aria-describedby": `contact-${field}-error` } as const
    : {};
  const error = (field: ContactField) => state.errors[field] && (
    <span id={`contact-${field}-error`} className={styles.error}>{contact.errors[field]}</span>
  );

  return (
    <form ref={formRef} action={action} noValidate className={styles.form}>
      {state.status === "failed" && (
        <div ref={noticeRef} tabIndex={-1} role="alert" className={styles.failed}>
          {contact.errors.failed} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </div>
      )}
      <div className={styles.field}>
        <label htmlFor="contact-name">{contact.name}</label>
        <input id="contact-name" name="name" autoComplete="name" required maxLength={CONTACT_LIMITS.name} defaultValue={state.values.name} {...invalid("name")} />
        {error("name")}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">{contact.email}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={CONTACT_LIMITS.email} defaultValue={state.values.email} {...invalid("email")} />
        {error("email")}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-company">{contact.company} <span>({contact.optional})</span></label>
        <input id="contact-company" name="company" autoComplete="organization" maxLength={CONTACT_LIMITS.company} defaultValue={state.values.company} />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-message">{contact.message}</label>
        <textarea id="contact-message" name="message" rows={4} required maxLength={CONTACT_LIMITS.message} placeholder={contact.messageHint} defaultValue={state.values.message} {...invalid("message")} />
        {error("message")}
      </div>
      <div aria-hidden="true" className={styles.trap}>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button type="submit" disabled={pending} className={styles.submit}>
        {pending ? contact.sending : contact.submit}
        <ArrowRight aria-hidden="true" strokeWidth={1.8} />
      </button>
      <p className={styles.privacy}>{contact.privacy} <a href={`/privacy${query}`}>{contact.privacyLink}</a></p>
    </form>
  );
}
