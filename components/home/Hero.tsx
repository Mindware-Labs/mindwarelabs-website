"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";
import { mailtoHref } from "@/lib/site";
import { cn } from "@/lib/utils";

/* Hero de la home, oscuro. Cabecera y hero comparten un mismo tramo `.dark` y
   la imagen los llena de borde a borde: el símbolo de Mindware construido como
   pieza, todavía en borrador (Blender, fuera del repo). El oscurecido va en la
   propia imagen; aquí no hay velos ni degradados.
   Dos encuadres: ancho (16:10) desde lg, con el símbolo a la derecha para que
   el texto caiga sobre la placa, y vertical (9:16) por debajo, con el símbolo
   arriba y el texto abajo. `withCards` añade la fila de tarjetas de servicio
   (variante en estudio; la home no la pinta). */
const ART = {
  wide: "/media/hero/draft-wide.webp",
  tall: "/media/hero/draft-tall.webp",
} as const;

export function Hero({ withCards = false }: { withCards?: boolean }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <div className="dark relative isolate flex min-h-svh flex-col bg-background text-foreground lg:h-svh lg:min-h-160">
      <picture className="absolute inset-0 -z-10 overflow-hidden">
        <source media="(min-width: 1024px)" srcSet={ART.wide} width={2400} height={1500} />
        {/* Decorativa: el mensaje está en el titular. */}
        <img
          src={ART.tall}
          width={1080}
          height={1920}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-top lg:object-[62%_45%]"
        />
      </picture>

      <header className="relative z-20">
        <div className="flex h-18 items-center justify-between px-gutter">
          <Link href="/" aria-label={t.nav.home} className="-mx-2 inline-flex h-11 items-center rounded-lg px-2">
            <Image
              src="/images/logos/white_logo_transparent_background.png"
              alt=""
              width={81}
              height={28}
              loading="eager"
              className="h-7 w-auto"
            />
          </Link>

          {/* Las tres opciones son de relleno: todavía no enlazan a nada. */}
          <nav aria-label={t.nav.label} className="-mr-3 hidden md:block">
            <ul className="flex items-center gap-2">
              {t.nav.placeholders.map((label) => (
                <li key={label}>
                  <a
                    href="#"
                    className="inline-flex h-11 items-center rounded-lg px-3 text-label text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <Button
            variant="ghost"
            size="icon"
            className="-mr-2.5 md:hidden"
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>

        {open ? (
          <nav
            id="site-menu"
            aria-label={t.nav.label}
            className="absolute inset-x-gutter top-full rounded-xl bg-card p-2 shadow-overlay md:hidden"
          >
            <ul>
              {t.nav.placeholders.map((label) => (
                <li key={label}>
                  <a href="#" className="flex h-11 items-center rounded-lg px-3 text-label text-foreground">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        <section
          aria-labelledby="hero-title"
          className={cn(
            "flex flex-1 flex-col justify-end px-gutter pb-10",
            "lg:justify-center lg:pb-18",
            withCards && "lg:pb-0",
          )}
        >
          <div className="max-w-124 lg:max-w-[34%] lg:min-w-104">
            <h1 id="hero-title" className="text-display">
              <span className="block text-foreground">{t.hero.headline}</span>{" "}
              <span className="block text-muted-foreground">{t.hero.headlineRest}</span>
            </h1>
            <p className="mt-6 text-lead text-muted-foreground">{t.hero.lead}</p>
            <Button asChild variant="secondary" size="lg" className="mt-8 max-sm:w-full">
              <a href={mailtoHref(t.contact.mailSubject)}>
                {t.hero.cta}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>

        {withCards ? (
          <ul
            aria-label={t.hero.servicesLabel}
            className="grid gap-3 px-gutter pb-10 sm:grid-cols-3 lg:max-w-240 lg:gap-4 lg:pb-12"
          >
            {t.hero.cards.map((card) => (
              <li
                key={card.title}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 lg:p-5"
              >
                <div>
                  <p className="text-label text-foreground">{card.title}</p>
                  <p className="mt-1 text-caption text-muted-foreground">{card.body}</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              </li>
            ))}
          </ul>
        ) : null}
      </main>
    </div>
  );
}
