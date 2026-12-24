import { type ContactData, type ContactField, contactFields } from "./types";

/* Un nombre, una arroba y un dominio con punto. Lo demás lo sabrá el servidor
   de correo: una regla más estricta rechaza direcciones reales. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

const rules: Record<ContactField, (value: string) => boolean> = {
  name: (value) => value.length > 0,
  email: (value) => EMAIL.test(value),
  company: () => true,
  message: (value) => value.length > 0,
};

export const isValid = (field: ContactField, value: string) => rules[field](value.trim());

/* Los campos que faltan por corregir, en el orden del formulario. */
export const invalidFields = (data: ContactData) => contactFields.filter((field) => !isValid(field, data[field]));
