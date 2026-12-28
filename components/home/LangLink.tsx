"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import type { Messages } from "@/lib/translations";

/* La misma página en el otro idioma. Conserva la sección que se está leyendo. */
function keepPlace({ currentTarget }: MouseEvent<HTMLAnchorElement>) {
  const url = new URL(location.href);
  url.searchParams.set("lang", currentTarget.hreflang);
  const section = Array.from(document.querySelectorAll("main > section[id]")).findLast((item) => item.getBoundingClientRect().top <= innerHeight * 0.45);
  url.hash = section && scrollY > innerHeight / 2 ? section.id : "";
  currentTarget.href = url.href;
}

export function LangLink({ language: { to }, className, children }: { language: Messages["language"]; className?: string; children: ReactNode }) {
  return <a href={`${usePathname()}?lang=${to}`} hrefLang={to} lang={to} onClick={keepPlace} className={className}>{children}</a>;
}
