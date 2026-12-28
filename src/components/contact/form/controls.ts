import { type ContactData, type ContactField, contactFields, isAsked } from "@/lib/contact";

export type Fields = readonly ContactField[];
export type Control = HTMLInputElement | HTMLTextAreaElement;

/* Lo escrito. El nombre de la empresa solo cuenta si se pide: al cambiar de
   opción se conserva en su campo, por si la persona vuelve. */
export const read = (form: HTMLFormElement) => {
  const written = new FormData(form);
  const data = Object.fromEntries(contactFields.map((field) => [field, String(written.get(field) ?? "")])) as ContactData;
  return isAsked("company", data) ? data : { ...data, company: "" };
};

/* El control que recibe el foco. En una elección, la opción marcada o la primera. */
export const controlOf = (form: HTMLFormElement, field: ContactField) =>
  (form.querySelector(`[name="${field}"]:checked`) ?? form.querySelector(`[name="${field}"]`)) as Control;

/* El campo que ha provocado el evento, si es uno. */
export const fieldOf = (target: EventTarget) => contactFields.find((field) => field === (target as Control).name);

/* El siguiente campo que se pide. */
export const nextOf = (field: ContactField, data: ContactData) =>
  contactFields.slice(contactFields.indexOf(field) + 1).find((other) => isAsked(other, data));

/* La misma lista si no cambia nada: así no se vuelve a escribir en la página. */
export const swap = (list: Fields, next: Fields) =>
  list.length === next.length && list.every((field) => next.includes(field)) ? list : next;
