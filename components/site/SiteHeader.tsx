"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";

/* Cabecera mínima: logo, idioma y la acción principal repetida en contorno
   (en la vista solo hay un primario, el del hero). La navegación completa
   llegará con el resto de secciones. */
export function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const other = lang === "en" ? "es" : "en";

  return (
    <header className="page-container flex h-18 items-center justify-between gap-4">
      <Link
        href="/"
        aria-label={t.nav.home}
        className="-mx-2 inline-flex h-11 items-center rounded-lg px-2"
      >
        {/* 81 × 28 es el tamaño pintado: así el srcset no pide el original de
            3400 px. */}
        <Image
          src="/images/logos/logo_transparent_background.png"
          alt=""
          width={81}
          height={28}
          loading="eager"
          className="h-7 w-auto"
        />
      </Link>
      <div className="flex items-center gap-2">
        <Button variant="ghost" lang={other} onClick={() => setLang(other)}>
          {t.nav.switchLang}
        </Button>
        <Button asChild variant="outline" className="max-sm:hidden">
          <a href={mailtoHref(t.contact.mailSubject)}>{t.nav.cta}</a>
        </Button>
      </div>
    </header>
  );
}
