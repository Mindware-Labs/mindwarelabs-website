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
  const [darkTheme, setDarkTheme] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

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

  /* El tema depende de la sección situada bajo la barra. Esto evita que la nav
     reaparezca blanca al subir dentro de una sección oscura y permite marcar
     futuras secciones oscuras sin acoplar la lógica a sus alturas. */
  useEffect(() => {
    const darkSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-navbar-theme="dark"]'),
    );

    const syncTheme = () => {
      const probeY = 40;
      const isDark = darkSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom > probeY;
      });
      setDarkTheme((current) => (current === isDark ? current : isDark));
    };

    /* Estado inicial correcto si se recarga la página ya scrolleada. */
    syncTheme();
    window.addEventListener("scroll", syncTheme, { passive: true });
    window.addEventListener("resize", syncTheme);
    return () => {
      window.removeEventListener("scroll", syncTheme);
      window.removeEventListener("resize", syncTheme);
    };
  }, []);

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
      <motion.span
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#AD74C3] to-[#7A3A8E]"
      />

      {/* Rejilla de tres columnas con los laterales a 1fr: los enlaces caen en
          el centro exacto del viewport pese a que el logo y el CTA no midan lo
          mismo. Con flex + justify-between el grupo central se descentraría. */}
      <div className="max-w-7xl mx-auto px-6 py-3.5 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex justify-start">
          <a href="#" className="flex items-center">
            <Image
              src={
                darkTheme
                  ? "/images/logos/white_logo_transparent_background.png"
                  : "/images/logos/logo_transparent_background.png"
              }
              alt="Mindware Labs"
              width={180}
              height={52}
              className="h-10 w-auto"
              priority
            />
          </a>
        </div>

        {/* Centro */}
        <div
          className="hidden md:flex items-center justify-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onMouseEnter={() => setHovered(item.href)}
              className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                darkTheme
                  ? "text-white/70 hover:text-white"
                  : "text-gray-600 hover:text-[#522566]"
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
                    darkTheme ? "bg-white/[0.10]" : "bg-[#522566]/[0.07]"
                  }`}
                />
              )}
              <span className="relative">{item.label}</span>
            </a>
          ))}
        </div>
        <div className="flex justify-end">
          <a
            href="#cta"
            className={`hidden md:inline-flex px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 hover:-translate-y-px ${
              darkTheme
                ? "bg-white text-[#1B0B2E] hover:shadow-[0_8px_30px_-6px_rgba(173,116,195,0.7)]"
                : "bg-[#522566] text-white hover:bg-[#7A3A8E] hover:shadow-lg hover:shadow-[#522566]/25"
            }`}
          >
            {CTA_LABEL}
          </a>

          <button
            className={`md:hidden transition-colors ${darkTheme ? "text-white" : "text-[#522566]"}`}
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
