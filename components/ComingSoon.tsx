"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import Image from "next/image";
import { useLang } from "@/components/LangProvider";
import { revealSpring } from "@/components/Reveal";

const EMAIL = "labsmindware@gmail.com";

/* Titular revelado palabra por palabra tras una máscara — mismo lenguaje de
   movimiento que el hero del sitio completo. */
function StaggeredHeadline({ lines }: { lines: { text: string; accent: boolean }[] }) {
  return (
    <motion.h1
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.055, delayChildren: 0.35 } },
      }}
      className="text-[2.25rem] sm:text-[2.75rem] md:text-[3.5rem] font-bold text-white leading-[1.08] tracking-tight"
    >
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(" ").map((word, wi) => (
            <span
              key={wi}
              className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
            >
              <motion.span
                variants={{
                  hidden: { y: "115%" },
                  visible: { y: 0, transition: revealSpring },
                }}
                className={`inline-block ${
                  line.accent
                    ? "text-shimmer bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent"
                    : ""
                }`}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
}

export default function ComingSoon() {
  const { lang, setLang, t } = useLang();
  const c = t.comingSoon;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      /* Portapapeles no disponible (contexto no seguro o permiso denegado).
         El enlace mailto de al lado sigue cubriendo el caso. */
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-linear-to-br from-[#3D1A4E] via-[#2A0E3F] to-[#1E0A2E]">
      {/* Orbes que respiran lentamente — dan profundidad sin robar atención */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -right-32 h-120 w-120 rounded-full bg-[#AD74C3]/12 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
          className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#7A3A8E]/20 blur-3xl"
        />
      </div>

      {/* Retícula de puntos con desvanecido radial */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
        }}
      />

      {/* Viñeta: oscurece los bordes y centra la mirada */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 50% 45%, transparent 40%, rgba(15,4,24,0.55) 100%)",
        }}
      />

      {/* Hairline superior con un destello que la recorre — obra en progreso */}
      <span aria-hidden className="absolute inset-x-0 top-0 z-20 h-px overflow-hidden bg-white/8">
        <motion.span
          animate={{ x: ["-120%", "520%"] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="block h-full w-1/5 bg-gradient-to-r from-transparent via-[#D9B8E6] to-transparent"
        />
      </span>

      {/* Selector de idioma */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="absolute top-5 right-5 z-20 sm:top-7 sm:right-7"
      >
        <button
          onClick={() => setLang(lang === "en" ? "es" : "en")}
          className="flex items-center gap-0.5 rounded-full border border-white/12 bg-white/5 p-0.5 text-[11px] font-semibold backdrop-blur-sm transition-colors duration-200 hover:border-white/25"
          aria-label="Switch language"
        >
          <span
            className={`rounded-full px-2.5 py-1 transition-colors duration-200 ${
              lang === "en" ? "bg-white/90 text-[#3D1A4E]" : "text-white/45"
            }`}
          >
            EN
          </span>
          <span
            className={`rounded-full px-2.5 py-1 transition-colors duration-200 ${
              lang === "es" ? "bg-white/90 text-[#3D1A4E]" : "text-white/45"
            }`}
          >
            ES
          </span>
        </button>
      </motion.div>

      {/* Bloque central */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={revealSpring}
        >
          <Image
            src="/images/logos/white_logo_transparent_background.png"
            alt="Mindware Labs"
            width={220}
            height={64}
            priority
            className="h-11 w-auto opacity-95 sm:h-13"
          />
        </motion.div>

        <motion.span
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...revealSpring, delay: 0.15 }}
          className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/6 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#AD74C3] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B8E6] sm:text-[11px]">
            {c.badge}
          </span>
        </motion.span>

        <div className="mt-7 max-w-3xl">
          <StaggeredHeadline
            lines={[
              { text: c.line1, accent: false },
              { text: c.line2, accent: true },
            ]}
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...revealSpring, delay: 0.65 }}
          className="mt-6 max-w-xl text-base leading-relaxed text-white/55 sm:text-[1.0625rem]"
        >
          {c.sub}
        </motion.p>

        {/* Separador */}
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.85, duration: 0.7, ease: "easeOut" }}
          className="mt-12 h-px w-28 bg-gradient-to-r from-transparent via-[#AD74C3]/60 to-transparent"
        />

        {/* Vías de contacto */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.95, duration: 0.6 }}
          className="mt-8 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35 sm:text-[11px]"
        >
          {c.contactLabel}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...revealSpring, delay: 1 }}
          className="mt-5 flex w-full max-w-md flex-col items-stretch gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center"
        >
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            href={`mailto:${EMAIL}`}
            className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-lg bg-white px-7 py-3.5 text-[0.9375rem] font-semibold text-[#3D1A4E] shadow-lg shadow-black/25 transition-shadow duration-300 hover:shadow-xl hover:shadow-black/35"
          >
            {/* Barrido de brillo en hover */}
            <span
              aria-hidden
              className="absolute inset-0 -translate-x-[150%] skew-x-12 bg-gradient-to-r from-transparent via-[#AD74C3]/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[150%]"
            />
            <Mail className="relative h-4 w-4" />
            <span className="relative">{c.emailCta}</span>
            <ArrowUpRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </motion.a>

          <button
            onClick={copyEmail}
            className="group inline-flex items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-5 py-3.5 text-[0.9375rem] text-white/70 backdrop-blur-sm transition-colors duration-200 hover:border-white/30 hover:bg-white/8 hover:text-white"
            aria-label={`${c.copy}: ${EMAIL}`}
          >
            <span className="tracking-tight">{EMAIL}</span>
            <span className="relative flex h-4 w-4 items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="check"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute"
                  >
                    <Check className="h-4 w-4 text-emerald-400" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute"
                  >
                    <Copy className="h-4 w-4 text-white/40 transition-colors duration-200 group-hover:text-white/70" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </button>
        </motion.div>

        {/* Confirmación de copia para lectores de pantalla */}
        <span aria-live="polite" className="sr-only">
          {copied ? c.copied : ""}
        </span>
      </div>

      {/* Pie */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.25, duration: 0.7 }}
        className="relative z-10 px-6 pb-7"
      >
        <span
          aria-hidden
          className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
        />
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-[11px] tracking-wide text-white/30">{c.tagline}</p>
          <p className="text-[11px] text-white/25">
            © {new Date().getFullYear()} Mindware Labs
          </p>
        </div>
      </motion.footer>
    </main>
  );
}
