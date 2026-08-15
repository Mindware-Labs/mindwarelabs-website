"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import dynamic from "next/dynamic";
import {
  Bot,
  Braces,
  CloudCog,
  PanelsTopLeft,
  Route,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

const ICONS: LucideIcon[] = [
  Braces,
  PanelsTopLeft,
  Route,
  Workflow,
  CloudCog,
  Bot,
];

type Service = {
  title: string;
  kicker: string;
  problem: string;
  solution: string;
};

function serviceWindow(index: number, total: number) {
  const center = index / (total - 1);
  const half = 0.095;
  return [
    center - half * 2,
    center - half,
    center,
    center + half,
    center + half * 2,
  ];
}

function DesktopServiceNode({
  service,
  index,
  total,
  progress,
  reducedMotion,
}: {
  service: Service;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const side = index % 2 === 0 ? "left" : "right";
  const row = Math.floor(index / 2);
  const Icon = ICONS[index];
  const input = serviceWindow(index, total);
  const opacity = useTransform(progress, input, [0.28, 0.48, 1, 0.48, 0.28]);
  const scale = useTransform(
    progress,
    input,
    reducedMotion ? [1, 1, 1, 1, 1] : [0.97, 0.985, 1, 0.985, 0.97],
  );
  const x = useTransform(
    progress,
    input,
    reducedMotion
      ? [0, 0, 0, 0, 0]
      : side === "left"
        ? [-10, -5, 0, -5, -10]
        : [10, 5, 0, 5, 10],
  );
  const lineScale = useTransform(progress, input, [0, 0.18, 1, 0.18, 0]);

  return (
    <motion.article
      style={{ opacity, scale, x }}
      className={`absolute z-20 w-[clamp(13.5rem,20vw,17.5rem)] ${
        side === "left"
          ? "left-28 text-right 2xl:left-0"
          : "right-28 text-left 2xl:right-0"
      }`}
      aria-label={`${String(index + 1).padStart(2, "0")}. ${service.title}`}
      data-row={row}
      data-side={side}
    >
      <div
        className={`relative rounded-2xl border border-white/[0.12] bg-[#180722]/70 p-3.5 backdrop-blur-xl transition-colors duration-300 ${
          side === "left" ? "pr-4" : "pl-4"
        }`}
      >
        <div
          className={`flex items-center gap-2.5 ${
            side === "left" ? "justify-end" : "justify-start"
          }`}
        >
          {side === "right" && (
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#D9B8E6]/20 bg-[#AD74C3]/10 text-[#D9B8E6]">
              <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />
            </span>
          )}
          <p className="text-[0.57rem] font-semibold uppercase leading-tight tracking-[0.14em] text-[#AD74C3]">
            {service.kicker}
          </p>
          <span className="font-mono text-[0.625rem] tracking-[0.18em] text-white/38">
            {String(index + 1).padStart(2, "0")}
          </span>
          {side === "left" && (
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-[#D9B8E6]/20 bg-[#AD74C3]/10 text-[#D9B8E6]">
              <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />
            </span>
          )}
        </div>
        <h3 className="mt-2 text-[clamp(0.95rem,1.25vw,1.05rem)] font-semibold leading-tight text-white">
          {service.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[0.7rem] leading-relaxed text-white/52">
          {service.solution}
        </p>

        <motion.span
          aria-hidden
          style={{ scaleX: lineScale }}
          className={`absolute top-1/2 h-px w-[clamp(3rem,5.5vw,6rem)] bg-gradient-to-r from-transparent via-[#D9B8E6]/80 to-[#D9B8E6] ${
            side === "left"
              ? "left-full origin-left"
              : "right-full origin-right rotate-180"
          }`}
        >
          <span className="absolute right-0 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_3px_rgba(217,184,230,0.75)]" />
        </motion.span>
      </div>
    </motion.article>
  );
}

function MobileServiceCard({
  service,
  index,
  total,
  progress,
  reducedMotion,
  onActive,
}: {
  service: Service;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
  onActive: () => void;
}) {
  const Icon = ICONS[index];
  const input = serviceWindow(index, total);
  const opacity = useTransform(progress, input, [0.35, 0.65, 1, 0.65, 0.35]);
  const y = useTransform(
    progress,
    input,
    reducedMotion ? [0, 0, 0, 0, 0] : [20, 10, 0, -10, -20],
  );
  const scale = useTransform(
    progress,
    input,
    reducedMotion ? [1, 1, 1, 1, 1] : [0.96, 0.98, 1, 0.98, 0.96],
  );

  return (
    <div className="flex min-h-[58svh] items-end pb-8">
      <motion.article
        style={{ opacity, y, scale }}
        onViewportEnter={onActive}
        viewport={{ amount: 0.55 }}
        className="w-full rounded-3xl border border-white/[0.14] bg-[#180722]/88 p-5 shadow-[0_24px_70px_rgba(5,0,10,0.34)] backdrop-blur-xl"
      >
        <div className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-xl border border-[#D9B8E6]/20 bg-[#AD74C3]/10 text-[#D9B8E6]">
            <Icon className="size-[1.125rem]" strokeWidth={1.7} aria-hidden />
          </span>
          <span className="font-mono text-[0.625rem] tracking-[0.2em] text-white/42">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
        <p className="mt-5 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[#AD74C3]">
          {service.kicker}
        </p>
        <h3 className="mt-1.5 text-xl font-semibold leading-tight text-white">
          {service.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-white/58">
          {service.solution}
        </p>
      </motion.article>
    </div>
  );
}

export default function BrainSection() {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const { t } = useLang();
  const services = t.services.items;
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 82,
    damping: 28,
    mass: 0.7,
    restDelta: 0.001,
  });

  /* Una vuelta completa enlaza las seis capacidades. En cada sexto de vuelta
     el shader hace un barrido adicional: el cerebro no es decoración, es el
     instrumento que registra el avance por el sistema de servicios. */
  const rotation = useTransform(
    smooth,
    [0, 1],
    reducedMotion ? [0, 0] : [-0.25, Math.PI * 2 - 0.25],
  );
  const orbitRotation = useTransform(
    smooth,
    [0, 1],
    reducedMotion ? [0, 0] : [-12, 348],
  );
  const progressScale = useTransform(smooth, [0, 1], [0.02, 1]);
  /* En móvil hay una cabecera y un cerebro en el flujo antes de la primera
     tarjeta. Este remapeo descuenta ese preámbulo para que la tarjeta que está
     frente al usuario sea también la que recibe el máximo énfasis. */
  const mobileProgress = useTransform(smooth, [0, 0.16, 1], [0, 0, 1]);

  useMotionValueEvent(smooth, "change", (value) => {
    if (!window.matchMedia("(min-width: 1280px)").matches) return;
    const next = Math.min(
      services.length - 1,
      Math.max(0, Math.round(value * (services.length - 1))),
    );
    setActiveIndex((current) => (current === next ? current : next));
  });

  return (
    <section
      id="vertientes"
      ref={ref}
      data-navbar-theme="dark"
      className="relative bg-[#100418] xl:h-[650svh]"
    >
      <div className="relative overflow-clip xl:sticky xl:top-0 xl:h-[100svh]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 38% 58% at 50% 52%, rgba(173,116,195,0.17), transparent 72%), radial-gradient(ellipse 30% 50% at 27% 58%, rgba(70,104,255,0.08), transparent 74%), radial-gradient(ellipse 30% 50% at 73% 48%, rgba(255,112,67,0.07), transparent 74%), linear-gradient(180deg, #190725 0%, #100418 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage:
              "radial-gradient(ellipse 82% 76% at 50% 50%, black 28%, transparent 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-8 pt-20 sm:px-6 xl:flex xl:h-full xl:flex-col xl:justify-center xl:py-10">
          <header className="mx-auto max-w-2xl text-center xl:shrink-0">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#AD74C3]" />
              <span className="text-[0.625rem] font-bold uppercase tracking-[0.22em] text-[#D9B8E6]">
                {t.services.eyebrow}
              </span>
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#AD74C3]" />
            </div>
            <h2 className="mt-4 text-[clamp(1.8rem,3.1vw,2.8rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-white">
              {t.services.heading1}{" "}
              <span className="bg-gradient-to-r from-[#D9B8E6] via-[#AD74C3] to-[#D9B8E6] bg-clip-text text-transparent">
                {t.services.heading2}
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/48 sm:text-[0.9375rem]">
              {t.services.sub}
            </p>
          </header>

          <div className="relative mt-5 hidden min-h-0 flex-1 xl:block">
            <div className="absolute inset-x-0 top-1/2 mx-auto aspect-square h-[min(60svh,36rem)] -translate-y-1/2">
              <motion.div
                aria-hidden
                style={{ rotate: orbitRotation }}
                className="absolute inset-[5%] rounded-full border border-[#D9B8E6]/[0.13]"
              >
                {services.map((service, index) => {
                  const angle = (index / services.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <span
                      key={service.title}
                      className={`absolute size-1.5 rounded-full transition-[background-color,box-shadow] duration-500 ${
                        activeIndex === index
                          ? "bg-white shadow-[0_0_14px_4px_rgba(217,184,230,0.85)]"
                          : "bg-[#AD74C3]/45"
                      }`}
                      style={{
                        left: `${50 + 50 * Math.cos(angle)}%`,
                        top: `${50 + 50 * Math.sin(angle)}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    />
                  );
                })}
              </motion.div>
              <div className="absolute inset-[13%] rounded-full border border-dashed border-white/[0.07]" />
              <BrainCanvas scrollRotation={rotation} scrollProgress={smooth} />

              <div className="pointer-events-none absolute inset-x-0 bottom-[4%] flex items-center justify-center gap-2">
                <span className="font-mono text-[0.625rem] tracking-[0.16em] text-white/40">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="h-px w-12 bg-white/16" />
                <span className="font-mono text-[0.625rem] tracking-[0.16em] text-white/24">
                  {String(services.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="absolute inset-0 mx-auto max-w-[74rem]">
              {services.map((service, index) => (
                <div
                  key={service.title}
                  className="absolute inset-x-0"
                  style={{ top: `${2 + Math.floor(index / 2) * 34}%` }}
                >
                  <DesktopServiceNode
                    service={service}
                    index={index}
                    total={services.length}
                    progress={smooth}
                    reducedMotion={reducedMotion}
                  />
                </div>
              ))}
            </div>

            <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-3">
              <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/34">
                {t.services.scrollHint}
              </span>
              <span className="relative h-px w-20 overflow-hidden bg-white/10">
                <motion.span
                  style={{ scaleX: progressScale }}
                  className="absolute inset-0 origin-left bg-[#D9B8E6]"
                />
              </span>
            </div>
          </div>

          <div className="relative mt-6 xl:hidden">
            <div className="sticky top-14 z-0 mx-auto aspect-square w-full max-w-[22rem]">
              <motion.div
                aria-hidden
                style={{ rotate: orbitRotation }}
                className="absolute inset-[6%] rounded-full border border-[#D9B8E6]/[0.14]"
              />
              <div className="absolute inset-[14%] rounded-full border border-dashed border-white/[0.07]" />
              <BrainCanvas scrollRotation={rotation} scrollProgress={smooth} />
            </div>

            <div className="relative z-10 -mt-8">
              {services.map((service, index) => (
                <MobileServiceCard
                  key={service.title}
                  service={service}
                  index={index}
                  total={services.length}
                  progress={mobileProgress}
                  reducedMotion={reducedMotion}
                  onActive={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {t.services.activeLabel}: {services[activeIndex].title}
          </p>
        </div>
      </div>
    </section>
  );
}
