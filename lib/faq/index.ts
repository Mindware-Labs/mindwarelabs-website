import type { Lang } from "../detect-lang";
import { en } from "./en";
import { es } from "./es";
import type { FaqKey, FaqMessages } from "./types";

export { faqKeys } from "./types";
export type { FaqKey, FaqMessages } from "./types";

export const faqMessages: Record<Lang, FaqMessages> = { en, es };

export const faqId = (key: FaqKey) => `faq-${key}`;
