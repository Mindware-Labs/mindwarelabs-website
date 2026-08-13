"use client";

import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useLang } from "@/components/LangProvider";

/* PLACEHOLDER — estructura de navegación de ejemplo mientras se define el
   mapa real del sitio. Sustituir por las secciones definitivas (y devolver
   las etiquetas a t.nav.links para que vuelvan a traducirse). */
const NAV_ITEMS = [
  { label: "Placeholder One", href: "#one" },
  { label: "Placeholder Two", href: "#two" },
  { label: "Placeholder Three", href: "#three" },
  { label: "Placeholder Four", href: "#four" },
];
const CTA_LABEL = "Placeholder CTA";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const { lang, setLang } = useLang();

  /* Barra de progreso de lectura, suavizada con spring para que no salte con
     el scroll por rueda. */
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  /* Se oculta al bajar y reaparece al subir: la página respira sin perder el
     acceso a la nav. */
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !mobileOpen);
  });

  /* El cambio a barra sólida se dispara al terminar el hero, no a un número
     fijo de píxeles: sobre el fondo oscuro el texto va en blanco y sobre el
     resto del sitio en gris. */
  useEffect(() => {
    let threshold = 0;
    const recalc = () => {
      const hero = document.querySelector<HTMLElement>("section");
      threshold = hero
        ? Math.max(hero.offsetHeight - 80, 0)
        : window.innerHeight * 0.85;
    };
    recalc();
    const onScroll = () => setScrolled(window.scrollY > threshold);
    /* Estado inicial correcto si se recarga la página ya scrolleada. */
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", recalc);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", recalc);
    };
  }, []);

  return (
    <motion.nav
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.06)]"
          : "bg-transparent"
      }`}
    >
      <motion.span
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#AD74C3] to-[#7A3A8E]"
      />

      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
        <a href="#" className="flex items-center shrink-0">
          <Image
            src={
              scrolled
                ? "/images/logos/logo_transparent_background.png"
                : "/images/logos/white_logo_transparent_background.png"
            }
            alt="Mindware Labs"
            width={180}
            height={52}
            className="h-10 w-auto"
            priority
          />
        </a>

        {/* Desktop */}
        <div
          className="hidden md:flex items-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onMouseEnter={() => setHovered(item.href)}
              className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                scrolled
                  ? "text-gray-600 hover:text-[#522566]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {/* Píldora que se desliza entre enlaces con layoutId en lugar de
                  aparecer y desaparecer en cada uno. */}
              {hovered === item.href && (
                <motion.span
                  layoutId="nav-hover"
                  aria-hidden
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className={`absolute inset-0 rounded-full ${
                    scrolled ? "bg-[#522566]/[0.07]" : "bg-white/[0.10]"
                  }`}
                />
              )}
              <span className="relative">{item.label}</span>
            </a>
          ))}

          <span
            aria-hidden
            className={`mx-3 h-5 w-px ${scrolled ? "bg-gray-200" : "bg-white/15"}`}
          />

          {/* Toggle de idioma — funcional, no es placeholder */}
          <button
            onClick={() => setLang(lang === "en" ? "es" : "en")}
            className={`flex items-center gap-0.5 rounded-full p-0.5 text-xs font-semibold border transition-colors duration-300 ${
              scrolled
                ? "border-gray-200 bg-gray-50"
                : "border-white/15 bg-white/[0.06] backdrop-blur-md"
            }`}
            aria-label="Switch language"
          >
            {(["en", "es"] as const).map((code) => (
              <span
                key={code}
                className={`relative px-2.5 py-1 rounded-full transition-colors duration-200 ${
                  lang === code
                    ? "text-white"
                    : scrolled
                      ? "text-gray-400"
                      : "text-white/45"
                }`}
              >
                {lang === code && (
                  <motion.span
                    layoutId="lang-pill"
                    aria-hidden
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#522566]"
                  />
                )}
                <span className="relative">{code.toUpperCase()}</span>
              </span>
            ))}
          </button>

          <a
            href="#cta"
            className={`ml-3 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 hover:-translate-y-px ${
              scrolled
                ? "bg-[#522566] text-white hover:bg-[#7A3A8E] hover:shadow-lg hover:shadow-[#522566]/25"
                : "bg-white text-[#1B0B2E] hover:shadow-[0_8px_30px_-6px_rgba(173,116,195,0.7)]"
            }`}
          >
            {CTA_LABEL}
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className={`md:hidden transition-colors ${scrolled ? "text-[#522566]" : "text-white"}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Drawer mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-6 py-5 space-y-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block text-gray-700 font-medium hover:text-[#522566] transition-colors py-1"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <div className="flex items-center gap-2 py-1">
                <span className="text-gray-400 text-sm font-medium">
                  Language:
                </span>
                {(["en", "es"] as const).map((code) => (
                  <button
                    key={code}
                    onClick={() => setLang(code)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      lang === code
                        ? "bg-[#522566] text-white"
                        : "text-gray-400 hover:text-[#522566]"
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
              <a
                href="#cta"
                className="block w-full text-center px-5 py-3 rounded-full text-sm font-semibold bg-[#522566] text-white"
                onClick={() => setMobileOpen(false)}
              >
                {CTA_LABEL}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
