/* El orden del formulario y las claves de sus textos. */
export const contactFields = ["kind", "name", "company", "email", "message"] as const;
/* Quién escribe. Solo a una empresa se le pide su nombre. */
export const contactKinds = ["company", "venture", "independent"] as const;

export type ContactField = typeof contactFields[number];
export type ContactKind = typeof contactKinds[number];
export type ContactData = Record<ContactField, string>;

type Label = { label: string; placeholder: string };

export type ContactMessages = {
  title: string;
  titleRest: string;
  lead: string;
  direct: string;
  copy: string;
  copied: string;
  kind: string;
  kinds: Record<ContactKind, string>;
  fields: Record<Exclude<ContactField, "kind">, Label>;
  errors: Record<ContactField, string>;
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
