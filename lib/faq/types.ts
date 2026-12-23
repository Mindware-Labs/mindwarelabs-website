/* El orden de la lista y las claves de los relieves y las anclas. */
export const faqKeys = [
  "projects", "existing", "cost", "time", "privacy", "errors", "support",
] as const;

export type FaqKey = typeof faqKeys[number];

type Answer = {
  /* El signo final lo dibuja Mark. */
  question: `${string}?`;
  lead: string;
  rest: string;
};

export type FaqMessages = {
  title: string;
  titleRest: string;
  items: Record<FaqKey, Answer>;
};
