import { headers } from "next/headers";
import { cache } from "react";
import { isLang, LANG_HEADER, LANG_PARAM, resolveLang } from "./detect-lang";

/* Compartido por los metadatos, el layout y la portada en la misma petición. */
export const requestLang = cache(async () => {
  const incoming = await headers();
  return resolveLang({
    url: incoming.get(LANG_HEADER),
    acceptLanguage: incoming.get("accept-language"),
  });
});

/* Si la petición trae `?lang`, los enlaces internos lo conservan para poder
   revisar un idioma de principio a fin. Sin parámetro queda vacío. */
export const langQuery = cache(async () => {
  const lang = (await headers()).get(LANG_HEADER);
  return isLang(lang) ? `?${LANG_PARAM}=${lang}` : "";
});
