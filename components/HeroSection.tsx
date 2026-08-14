"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { useLang } from "@/components/LangProvider";

const DarkMatterBackground = dynamic(
  () => import("@/components/DarkMatterBackground"),
  { ssr: false, loading: () => null },
);

/* Único destino real que existe hoy. El correo ya está publicado en el JSON-LD
   del layout, así que no expone nada nuevo. Sustituir por la URL de agenda
   cuando exista. */
const CONTACT_HREF = "mailto:labsmindware@gmail.com";

/* Anillo de foco compartido: sobre el ciruela del hero el anillo por defecto
   del navegador es prácticamente invisible. */
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B8E6]";

/* Desplazamiento máximo del efecto magnético, en píxeles. Sin tope, un cursor
   lejano arrastraba el botón fuera de donde el usuario había apuntado. */
const MAGNET_MAX = 10;

function Magnetic({
  children,
  strength = 0.28,
}: {
  children: React.ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  return (
    <motion.span
      ref={ref}
      style={{ x: sx, y: sy }}
      className="inline-block [@media(hover:none)]:!translate-x-0 [@media(hover:none)]:!translate-y-0"
      onPointerMove={(e) => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
          return;
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const clamp = (v: number) =>
          Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v));
        x.set(clamp((e.clientX - (r.left + r.width / 2)) * strength));
        y.set(clamp((e.clientY - (r.top + r.height / 2)) * strength));
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/* Titular revelado palabra por palabra.

   La animación es CSS y no framer-motion a propósito. Con framer, el estado
   `initial` es lo que se sirve en el HTML: cada palabra salía a translateY(115%)
   dentro de una máscara y el titular —que es el elemento LCP— no aparecía hasta
   que el bundle hidrataba. Con keyframes CSS arranca en el primer pintado, sin
   depender de JS, y sigue funcionando con JS desactivado. */
function StaggeredHeadline({
  lines,
}: {
  lines: { text: string; accent: boolean }[];
}) {
  let index = 0;
  return (
    <h1
      /* El tope de 4.5rem evita que las cuatro líneas desborden en pantallas
         anchas; el término vh evita que desborden en pantallas bajas, que es
         donde los CTAs se caían del pliegue. */
      className="text-[clamp(2.25rem,min(5.2vw,7.4vh),4.5rem)] font-bold text-white leading-[1.0] tracking-[-0.035em] text-balance"
    >
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.text.split(" ").map((word, wi, words) => {
            const delay = 0.2 + index++ * 0.05;
            return (
              <span key={wi}>
                {/* La máscara recorta la palabra mientras sube. */}
                <span className="inline-block overflow-hidden align-bottom">
                  <span
                    className={`hero-word inline-block ${
                      line.accent
                        ? "text-shimmer bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent"
                        : ""
                    }`}
                    style={{ animationDelay: `${delay}s` }}
                  >
                    {word}
                  </span>
                </span>
                {/* Espacio real y no margen: con margen, el texto copiado y el
                    buscador del navegador recibían "SoftwareBuiltAround". */}
                {wi < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

export default function HeroSection() {
  const { t } = useLang();
  const h = t.hero;

  /* Salida por parallax: al scrollear el contenido se despega del fondo y se
     desvanece antes de que la sección siguiente lo alcance. */
  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 700], [0, 130]);
  const contentOpacity = useTransform(scrollY, [0, 480], [1, 0]);
  const bgScale = useTransform(scrollY, [0, 700], [1, 1.08]);

  return (
    /* El color de respaldo es el centro del degradado del shader: mientras el
       canvas carga (ssr:false) la sección ya está en el ciruela correcto y no
       hay destello negro. */
    <section
      data-navbar-theme="dark"
      className="relative isolate min-h-[100svh] flex flex-col overflow-hidden bg-[#2A0E3F]"
    >
      {/* Campo de materia oscura — WebGL, un solo draw call */}
      <motion.div
        aria-hidden
        style={{ scale: bgScale }}
        className="absolute inset-0 z-0"
      >
        <DarkMatterBackground />
      </motion.div>

      {/* Retícula de puntos — la misma que la vista ComingSoon, para que las
          dos pantallas se lean como el mismo sitio. */}
      <div
        aria-hidden
        className="absolute inset-0 z-10 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
        }}
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        /* flex-1 en columna: el bloque se centra en el espacio que sobra tras
           el indicador, en vez de centrarse en la sección entera. Así los dos
           no pueden solaparse por muy baja que sea la ventana.

           El relleno cede en pantallas bajas: 232px fijos de padding eran lo
           que empujaba los CTAs fuera del pliegue a 650px de alto. */
        className="relative z-20 flex flex-1 flex-col justify-center w-full max-w-5xl mx-auto px-6 pt-16 pb-6 [@media(min-height:820px)]:pt-24 [@media(min-height:820px)]:pb-10 text-center"
      >
        <div className="hero-fade" style={{ animationDelay: "0s" }}>
          {/* border-white/35: a white/12 el borde daba 1.40:1 contra el fondo,
              por debajo del 3:1 que WCAG 1.4.11 pide a los elementos no
              textuales. Medido: /30 se queda en 2.62 y /35 llega a 3.11. */}
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-white/[0.04] backdrop-blur-md px-4 py-1.5 mb-8">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#AD74C3] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#AD74C3]" />
            </span>
            {/* Tamaños en rem y no en px: en px el texto ignoraba por completo
                la preferencia de tamaño de fuente del usuario (WCAG 1.4.4). */}
            <span className="text-[#D9B8E6] text-[0.625rem] md:text-[0.6875rem] font-semibold uppercase tracking-[0.2em]">
              {h.eyebrow}
            </span>
          </span>
        </div>

        <StaggeredHeadline
          lines={[
            { text: h.line1, accent: false },
            { text: h.line2, accent: false },
            { text: h.line3, accent: true },
            { text: h.line4, accent: true },
          ]}
        />

        <p
          /* 65% y no 55%: a 55 el párrafo se quedaba en 3.8:1 sobre el fondo
             cuando el barrido lo cruza — por debajo de AA. */
          className="hero-fade mt-8 mx-auto max-w-xl text-base md:text-[1.0625rem] text-white/65 leading-relaxed text-pretty"
          style={{ animationDelay: "0.45s" }}
        >
          {h.sub}
        </p>

        <div
          className="hero-fade mt-10 flex flex-col sm:flex-row gap-3 justify-center items-center"
          style={{ animationDelay: "0.55s" }}
        >
          <Magnetic>
            <a
              href={CONTACT_HREF}
              className={`group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-white text-[#1B0B2E] font-semibold text-[0.9375rem] shadow-[0_8px_40px_-8px_rgba(173,116,195,0.6)] hover:shadow-[0_12px_50px_-6px_rgba(173,116,195,0.85)] transition-shadow duration-300 ${FOCUS_RING}`}
            >
              {/* Barrido de brillo al pasar el cursor */}
              <span
                aria-hidden
                className="absolute inset-0 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#AD74C3]/25 to-transparent skew-x-12"
              />
              <span className="relative">{h.ctaPrimary}</span>
              <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
            </a>
          </Magnetic>

          <Magnetic strength={0.18}>
            <a
              href="#vertientes"
              className={`inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-white/35 bg-white/[0.03] backdrop-blur-md text-white/85 font-medium text-[0.9375rem] hover:bg-white/[0.08] hover:border-white/55 hover:text-white transition-colors duration-300 ${FOCUS_RING}`}
            >
              {h.ctaSecondary}
            </a>
          </Magnetic>
        </div>
      </motion.div>

      {/* Indicador de scroll. En flujo normal y no en absolute: así no puede
          pisar nunca a los CTAs por baja que sea la ventana. Se oculta también
          por altura, no solo por ancho: por debajo de 700px de alto ya no cabe
          sin empujar los botones fuera del pliegue. */}
      <a
        href="#vertientes"
        aria-label="Scroll"
        /* px-4 no es estético: ensancha el área de pulsación de 24 a 56px sin
           mover el icono. */
        className={`hero-fade relative z-20 hidden md:[@media(min-height:700px)]:flex shrink-0 self-center px-4 pb-14 flex-col items-center gap-2 group ${FOCUS_RING}`}
        style={{ animationDelay: "1.5s" }}
      >
        <span className="flex items-start justify-center w-6 h-10 rounded-full border border-white/35 group-hover:border-white/60 transition-colors duration-300 p-1.5">
          <motion.span
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-2 rounded-full bg-[#AD74C3]"
          />
        </span>
      </a>
    </section>
  );
}
