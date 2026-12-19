"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { useLang } from "@/components/LangProvider";
import { REFACTOR_HERO_COPY } from "./copy";
import styles from "./refactor.module.css";

/* Hero de la rama `refactor` (components/HeroSection.tsx allí), traído tal cual
   como variante de comparación de /fondo. Cambios respecto al original: el
   fondo y el texto se importan de esta carpeta y las clases de animación salen
   de refactor.module.css en vez de app/globals.css. */

const ApertureBackground = dynamic(() => import("./ApertureBackground"), {
  ssr: false,
  loading: () => null,
});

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
      className="block w-full sm:w-64 [@media(hover:none)]:!translate-x-0 [@media(hover:none)]:!translate-y-0"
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
      className="w-full max-w-4xl mx-auto text-center text-[clamp(2.25rem,min(5.2vw,7.4vh),4.5rem)] font-bold text-white leading-[1.0] tracking-[-0.035em] text-balance"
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
                    className={`${styles.word} inline-block ${
                      line.accent
                        ? `${styles.shimmer} bg-[linear-gradient(90deg,#D9B8E6,#AD74C3,#D9B8E6)] bg-clip-text text-transparent`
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

/* `showContent={false}` deja solo el fondo, para el modo `?contenido=0`. */
export default function RefactorHero({
  showContent = true,
}: {
  showContent?: boolean;
}) {
  const { lang } = useLang();
  const h = REFACTOR_HERO_COPY[lang];

  /* Salida por parallax: al scrollear el contenido se despega del fondo y se
     desvanece antes de que la sección siguiente lo alcance. */
  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 700], [0, 130]);
  const contentOpacity = useTransform(scrollY, [0, 480], [1, 0]);
  const bgScale = useTransform(scrollY, [0, 700], [1, 1.08]);

  return (
    /* El color de respaldo es el centro del degradado del shader: mientras el
       canvas carga (ssr:false) la sección ya está en el ciruela correcto y no
       hay destello negro. Es un escalón más hondo que la rampa del resto del
       sitio porque el fondo del hero SUMA luz sobre él (§ ApertureBackground)
       y necesita lienzo oscuro; el resto de secciones sigue en #2A0E3F. */
    <section
      data-navbar-theme="dark"
      className="relative isolate min-h-[100svh] flex flex-col overflow-hidden bg-[#210B31]"
    >
      {/* El haz enfocado — WebGL, un solo draw call.

          No hay encima ninguna capa CSS de puntos ni de rejilla. Un patrón de
          paso fijo por delante de un espacio con profundidad de campo se lee
          como dos sistemas que no tienen nada que ver: uno pegado al cristal y
          otro detrás. La continuidad con el resto del sitio la sostiene la
          rampa de marca, no el mismo patrón repetido en cada sección. */}
      <motion.div
        aria-hidden
        style={{ scale: bgScale }}
        className="absolute inset-0 z-0"
      >
        <ApertureBackground />
      </motion.div>

      {showContent && (
        <>
          <motion.div
            style={{ y: contentY, opacity: contentOpacity }}
            /* El contenido se centra en el área útil situada ENTRE el borde
           inferior de la navbar (72px) y el final del hero. El indicador de
           scroll es absoluto y no participa en el reparto: si estuviera en
           flujo reservaría 96px abajo y desplazaría todo el bloque hacia
           arriba. */
            className="relative z-20 flex min-h-[100svh] flex-1 flex-col items-center justify-center w-full max-w-5xl mx-auto px-6 pt-[4.25rem] pb-0 text-center lg:pt-[4.5rem]"
          >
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
              className={`${styles.fade} w-full mt-8 mx-auto max-w-xl text-center text-base md:text-[1.0625rem] text-white/65 leading-relaxed text-pretty`}
              style={{ animationDelay: "0.45s" }}
            >
              {h.sub}
            </p>

            <div
              className={`${styles.fade} mt-10 mx-auto flex w-full max-w-64 flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row`}
              style={{ animationDelay: "0.55s" }}
            >
              <Magnetic>
                <a
                  href={CONTACT_HREF}
                  className={`group relative flex w-full items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-white text-[#1B0B2E] font-semibold text-[0.9375rem] shadow-[0_8px_40px_-8px_rgba(173,116,195,0.6)] hover:shadow-[0_12px_50px_-6px_rgba(173,116,195,0.85)] transition-shadow duration-300 ${FOCUS_RING}`}
                >
                  <span className="relative">{h.ctaPrimary}</span>
                  <ArrowRight className="relative w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </a>
              </Magnetic>

              <Magnetic strength={0.18}>
                {/* El borde va al 50% y no al 35% que llevaba. Es el único trazo
                que delimita este control, así que WCAG 1.4.11 le pide 3:1
                contra el fondo, y al 35% se quedaba en 2.4:1 — ya fallaba con
                el fondo anterior, no es cosa del nuevo. Medido sobre el peor
                píxel que el campo alcanza bajo el botón: 50% da 4.3:1 real y
                3.4:1 incluso contra la cota teórica, que asume línea de
                corriente, pulso, cursor y velocidad máxima coincidiendo en el
                mismo píxel. El hover sube en proporción para que siga
                leyéndose como un cambio de estado. */}
                <a
                  href="#vertientes"
                  className={`flex w-full items-center justify-center gap-2 px-6 py-4 rounded-full border border-white/50 bg-white/[0.03] backdrop-blur-md text-white/85 font-medium text-[0.9375rem] hover:bg-white/[0.08] hover:border-white/70 hover:text-white transition-colors duration-300 ${FOCUS_RING}`}
                >
                  {h.ctaSecondary}
                </a>
              </Magnetic>
            </div>
          </motion.div>

          {/* Indicador superpuesto: no altera el centro geométrico del contenido.
          Solo aparece cuando la altura deja espacio suficiente para que no
          pueda acercarse a los CTAs. */}
          <a
            href="#vertientes"
            aria-label="Scroll"
            /* px-4 no es estético: ensancha el área de pulsación de 24 a 56px sin
           mover el icono. */
            className={`${styles.fade} absolute inset-x-0 bottom-0 z-20 mx-auto hidden w-fit md:[@media(min-height:820px)]:flex px-4 pb-14 flex-col items-center gap-2 group ${FOCUS_RING}`}
            style={{ animationDelay: "1.5s" }}
          >
            {/* Un escalón por encima del CTA (60% frente a 50%) y no por capricho:
            este aro cae fuera de la elipse que protege el bloque de contenido,
            así que el campo pasa por detrás a plena intensidad. Con 50% cumple
            de sobra en la práctica —4.3:1 sobre 100 s de animación con el
            cursor encima— pero se queda en 2.7:1 contra la cota teórica; con
            60% cumple también contra ella. El punto interior no puede sostener
            solo la identificación del control: #AD74C3 no llega a 3:1 ahí. */}
            <span className="flex items-start justify-center w-6 h-10 rounded-full border border-white/60 group-hover:border-white/80 transition-colors duration-300 p-1.5">
              <motion.span
                animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-1 h-2 rounded-full bg-[#AD74C3]"
              />
            </span>
          </a>
        </>
      )}
    </section>
  );
}
