/* El orden del formulario y las claves de sus textos. */
export const contactFields = ["name", "email", "company", "message"] as const;

export type ContactField = typeof contactFields[number];
export type ContactData = Record<ContactField, string>;

type Label = { label: string; placeholder: string };

export type ContactMessages = {
  title: string;
  titleRest: string;
  lead: string;
  direct: string;
  copy: string;
  copied: string;
  fields: Record<ContactField, Label>;
  optional: string;
  errors: Record<Exclude<ContactField, "company">, string>;
  send: string;
  sending: string;
  retry: string;
  failed: string;
  /* `{name}` va dentro de la frase: cada idioma decide dónde. */
  thanks: `${string}{name}${string}`;
  /* Lo que cambia entre la demostración y el servicio real. Ver `submit.ts`. */
  demo: Outcome;
  live: Outcome;
  again: string;
};

/* `notice` acompaña al botón antes de enviar, si hace falta. */
type Outcome = { notice?: string; done: string; detail: string };
