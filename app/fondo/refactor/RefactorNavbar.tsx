"use client";

import { useCallback, useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";

/* Navbar de la rama `refactor` (components/Navbar.tsx allí), traída tal cual
   para acompañar a RefactorHero en /fondo?v=refactor. Único cambio: los grises
   y el negro de la paleta por defecto de Tailwind, desactivada en esta rama
   (`--color-*: initial`), van como valores literales con el mismo tono. Se
   quitó la barra de progreso de scroll (la línea morada bajo la navbar). */

/* PLACEHOLDER — estructura de navegación de ejemplo mientras se define el mapa
   real del sitio. Se renderizan como <span> y NO como <a>: mientras no exista
   destino, un enlace que no lleva a ninguna parte falla en silencio, que es
   peor que no ofrecerlo. Al definir las secciones, devolver el <a href> y las
   etiquetas a t.nav.links para que vuelvan a traducirse. */
const NAV_ITEMS = [
  { label: "Placeholder One", id: "one" },
  { label: "Placeholder Two", id: "two" },
  { label: "Placeholder Three", id: "three" },
  { label: "Placeholder Four", id: "four" },
];
const CTA_LABEL = "Placeholder CTA";

/* Único destino real que existe hoy. El correo está publicado en el JSON-LD del
   layout, así que no expone nada nuevo. */
const CONTACT_HREF = "mailto:labsmindware@gmail.com";

/* Anillo de foco compartido. Sin esto el teclado depende del anillo por defecto
   del navegador, que sobre el ciruela del hero es prácticamente invisible. */
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B8E6] focus-visible:rounded-sm";

export default function RefactorNavbar() {
  const [darkTheme, setDarkTheme] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const { scrollY } = useScroll();

  /* Se oculta al bajar y reaparece al subir. El guard de igualdad evita
     reprogramar trabajo de React en cada frame de scroll. */
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const next = y > prev && y > 240 && !mobileOpen;
    setHidden((current) => (current === next ? current : next));
  });

  /* El tema depende de la sección situada bajo la barra.

     Los límites se leen UNA vez (y al redimensionar) en lugar de llamar a
     getBoundingClientRect en cada evento de scroll: aquello forzaba dos
     recálculos de layout por frame en el hilo principal. offsetTop no cambia
     con el scroll, así que comparar contra scrollY da la misma respuesta. */
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-navbar-theme="dark"]'),
    );
    let bounds: { top: number; bottom: number }[] = [];

    const measure = () => {
      bounds = sections.map((s) => ({
        top: s.offsetTop,
        bottom: s.offsetTop + s.offsetHeight,
      }));
    };

    const sync = () => {
      const probe = window.scrollY + 40;
      const isDark = bounds.some((b) => probe >= b.top && probe < b.bottom);
      setDarkTheme((current) => (current === isDark ? current : isDark));
    };

    const onResize = () => {
      measure();
      sync();
    };

    measure();
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  /* El drawer necesita salida por Escape y bloqueo del scroll de fondo: sin
     ellos queda un panel del que solo se sale acertándole al botón. */
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobile();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, closeMobile]);

  return (
    <motion.nav
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        darkTheme
          ? "bg-transparent"
          : "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.06)]"
      }`}
    >

      {/* Rejilla de tres columnas con los laterales a 1fr para que el grupo
          central caiga en el centro exacto.

          La versión de escritorio arranca en lg y no en md: entre 768 y ~925px
          la pista central reclamaba su ancho máximo primero, el CTA imponía su
          mínimo a la derecha y el logo se quedaba con 0px de ancho — literal,
          medido. Por debajo de lg va la disposición de dos columnas. */}
      <div className="max-w-7xl mx-auto px-6 py-3.5 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex justify-start">
          <a href="#" className={`flex items-center shrink-0 ${FOCUS_RING}`}>
            {/* width/height son los del archivo real (256×88). Antes declaraba
                180×52, una proporción distinta, y como el <img> no lleva
                object-fit se estiraba en cuanto la pista se quedaba corta. */}
            <Image
              src={
                darkTheme
                  ? "/images/logos/white_logo_transparent_background.png"
                  : "/images/logos/logo_transparent_background.png"
              }
              alt="Mindware Labs"
              width={256}
              height={88}
              className="h-10 w-[116px] shrink-0 object-contain"
              priority
            />
          </a>
        </div>

        {/* Centro */}
        <div
          className="hidden lg:flex items-center justify-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_ITEMS.map((item) => (
            <span
              key={item.id}
              onMouseEnter={() => setHovered(item.id)}
              className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 select-none ${
                darkTheme ? "text-white/70" : "text-[#4b5563]"
              }`}
            >
              {hovered === item.id && (
                <motion.span
                  layoutId="nav-hover"
                  aria-hidden
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className={`absolute inset-0 rounded-full ${
                    darkTheme ? "bg-white/[0.10]" : "bg-[#522566]/[0.07]"
                  }`}
                />
              )}
              <span className="relative">{item.label}</span>
            </span>
          ))}
        </div>

        <div className="flex justify-end">
          {/* transition-transform y no transition-all: `all` incluía box-shadow
              y background-color, que no son propiedades de compositor. */}
          <a
            href={CONTACT_HREF}
            /* py-3 y no py-2.5: 40px de alto se quedaba por debajo de los 44
               que piden las guías de plataforma. */
            className={`hidden lg:inline-flex px-5 py-3 rounded-full text-sm font-semibold transition-transform duration-300 hover:-translate-y-px ${FOCUS_RING} ${
              darkTheme
                ? "bg-white text-[#1B0B2E]"
                : "bg-[#522566] text-white hover:bg-[#7A3A8E]"
            }`}
          >
            {CTA_LABEL}
          </a>

          {/* -m-2 p-2 amplía el área táctil a 40px sin mover el icono: el botón
              medía 24×24, muy por debajo de cualquier guía de plataforma. */}
          <button
            className={`lg:hidden -m-2 p-2 transition-colors ${FOCUS_RING} ${
              darkTheme ? "text-white" : "text-[#522566]"
            }`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Drawer mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Velo: cerrar tocando fuera, que es lo primero que intenta
                cualquiera antes de buscar el botón. */}
            <motion.button
              aria-label="Cerrar menú"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobile}
              className="lg:hidden fixed inset-0 top-full -z-10 bg-[#000]/40"
            />
            {/* Se anima opacidad y transform, no height: la altura es propiedad
                de layout y disparaba layout+paint en cada frame del muelle. */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-[#f3f4f6] shadow-lg"
            >
              <div className="px-6 py-5 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <span
                    key={item.id}
                    className="block text-[#374151] font-medium py-2 select-none"
                  >
                    {item.label}
                  </span>
                ))}
                <a
                  href={CONTACT_HREF}
                  className={`block w-full text-center mt-3 px-5 py-3 rounded-full text-sm font-semibold bg-[#522566] text-white ${FOCUS_RING}`}
                  onClick={closeMobile}
                >
                  {CTA_LABEL}
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
