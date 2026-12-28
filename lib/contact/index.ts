import type { Lang } from "../detect-lang";
import { en } from "./en";
import { es } from "./es";
import type { ContactMessages } from "./types";

export { contactFields, contactKinds } from "./types";
export { isAsked } from "./validate";
export type { ContactData, ContactField, ContactMessages } from "./types";

export const contactMessages: Record<Lang, ContactMessages> = { en, es };

/* La portada, en la sección de contacto. */
export const contactHref = (lang: Lang): `/${string}` => `/?lang=${lang}#contact`;
