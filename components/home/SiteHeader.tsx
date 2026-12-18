"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/components/LangProvider";

export function SiteHeader() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-20">
      <div className="page-container flex h-18 items-center justify-between">
        {/* Tamaño del logo atado a la navegación: con 38 px de alto, las
            minúsculas del logotipo miden lo mismo que las de las opciones
            (`text-label`, 15 px: altura de x ≈ 7,4 px). El PNG trae aire
            transparente (el logo visible ocupa el 66 % del alto y deja un 6 %
            del ancho a cada lado); `-ml-1.5` lo compensa para que el logo
            visible empiece en la línea del texto. Desde `md`, `translate-y-px` lleva
            su centro óptico a la línea central de las minúsculas de las
            opciones; en móvil se queda centrado con el botón de menú. */}
        <Link href="/" aria-label={t.nav.home} className="-mx-2 inline-flex h-11 items-center rounded-lg px-2">
          <Image
            src="/images/logos/white_logo_transparent_background.png"
            alt=""
            width={110}
            height={38}
            loading="eager"
            className="-ml-1.5 h-9.5 w-auto max-w-none md:translate-y-px"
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
  );
}
