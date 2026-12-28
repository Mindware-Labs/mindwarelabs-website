import { type ContactData, type ContactField, contactFields, contactKinds } from "./types.ts";

/* Un nombre, una arroba y un dominio con punto. Lo demás lo sabrá el servidor
   de correo: una regla más estricta rechaza direcciones reales. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

const rules: Record<ContactField, (value: string) => boolean> = {
  kind: (value) => contactKinds.some((kind) => kind === value),
  name: (value) => value.length > 0,
  email: (value) => EMAIL.test(value),
  company: (value) => value.length > 0,
  message: (value) => value.length > 0,
};

/* El nombre de la empresa solo se pide a una empresa. */
export const isAsked = (field: ContactField, { kind }: ContactData) => field !== "company" || kind === "company";

export const isValid = (field: ContactField, data: ContactData) => !isAsked(field, data) || rules[field](data[field].trim());

/* Los campos que faltan por corregir, en el orden del formulario. */
export const invalidFields = (data: ContactData) => contactFields.filter((field) => !isValid(field, data));
