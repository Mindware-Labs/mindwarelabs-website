import { headers } from "next/headers";
import { cache } from "react";
import { LANG_HEADER, resolveLang } from "./detect-lang";

/* Compartido por los metadatos, el layout y la portada en la misma petición. */
export const requestLang = cache(async () => {
  const incoming = await headers();
  return resolveLang({
    url: incoming.get(LANG_HEADER),
    acceptLanguage: incoming.get("accept-language"),
  });
});
