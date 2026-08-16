"use client";

import { useEffect, useRef, useState } from "react";

const PANEL_ID = "mindware-nexus-widget-nxbot_a912aae5b04bf00d6c25";
const PANEL_SRC =
  "https://nexus-frontend-xi-blue.vercel.app/widget/nxbot_a912aae5b04bf00d6c25?embedded=1";

/* Mismo anillo de foco que la navbar: sobre el ciruela de marca el anillo por
   defecto del navegador es prácticamente invisible. */
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9B8E6]";

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  /* Salida por Escape: el panel tapa la esquina inferior y sin esto solo se
     cierra acertándole al lanzador. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* El foco entra al marco al abrir y vuelve al lanzador al cerrar. El
     contenido es de otro origen, así que enfocar el <iframe> es todo lo que
     podemos hacer; sin esto el teclado se queda detrás del panel. */
  useEffect(() => {
    if (open) frameRef.current?.focus();
    else if (document.activeElement === frameRef.current)
      launcherRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* El iframe NO se desmonta al cerrar: eso recarga el widget y borra la
          conversación. Se oculta con `visibility` —no con opacidad sola— para
          que no quede como parada de tabulación, e `inert` lo saca también del
          árbol accesible. */}
      <div
        data-open={open}
        inert={!open}
        aria-hidden={!open}
        className={`chat-panel fixed right-5 sm:right-6 bottom-[calc(env(safe-area-inset-bottom,0px)+5.75rem)] z-[999998] w-[380px] max-w-[calc(100vw-2.5rem)] h-[620px] max-h-[calc(100dvh-9rem)] origin-bottom-right overflow-hidden rounded-3xl bg-[#1E0A2E] ring-1 ring-[#D9B8E6]/20 shadow-[0_30px_80px_-24px_rgba(20,6,32,0.85)] ${
          open
            ? "visible scale-100 opacity-100 translate-y-0"
            : "invisible scale-95 opacity-0 translate-y-2.5"
        }`}
      >
        <iframe
          ref={frameRef}
          id={PANEL_ID}
          src={PANEL_SRC}
          title="Chat de Asistente Nexus"
          className="h-full w-full border-0"
        />
      </div>

      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Cerrar chat" : "Abrir chat"}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        /* 56px sin texto: la etiqueta "Abrir chat" competía con el CTA de la
           navbar en escritorio y en móvil había que esconderla de todos modos.
           El nombre accesible lo pone aria-label, que además ya cambia con el
           estado.

           El resplandor del hover es box-shadow y no un hijo con blur: un hijo
           con z-index negativo dentro de este botón —que ya crea contexto de
           apilamiento por fixed + z-index— se pinta ENCIMA de su propio
           degradado, no detrás.

           Se transiciona `translate`/`scale` y no `transform`, porque es lo
           que emite Tailwind v4 para -translate-y-0.5 y scale-95; con
           `transform` en la lista el levantamiento del hover daba un salto. */
        className={`group fixed right-5 sm:right-6 bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] sm:bottom-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] z-[999999] grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-[linear-gradient(140deg,#7A3A8E_0%,#522566_52%,#3D1A4E_100%)] text-white shadow-[0_16px_36px_-12px_rgba(30,10,46,0.9),inset_0_1px_0_rgba(255,255,255,0.18)] transition-[translate,scale,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_46px_-12px_rgba(122,58,142,0.8),0_0_0_7px_rgba(173,116,195,0.15),inset_0_1px_0_rgba(255,255,255,0.22)] active:translate-y-0 active:scale-95 ${FOCUS_RING}`}
      >
        {/* Halo de atención, solo con el panel cerrado. `animate-ping` ya está
            en la lista de animaciones que globals.css apaga con
            prefers-reduced-motion; `motion-reduce:hidden` lo retira además del
            todo, porque apagada la animación quedaría un aro fijo. */}
        {!open && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 animate-ping rounded-full border border-[#AD74C3] [animation-duration:2.6s] motion-reduce:hidden"
          />
        )}

        {/* Los dos iconos se apilan y se cruzan con opacidad + giro en lugar de
            intercambiarse, para que no haya salto de layout entre estados. */}
        <span className="relative block h-6 w-6">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className={`absolute inset-0 h-6 w-6 transition-all duration-300 motion-reduce:transition-none ${
              open
                ? "rotate-90 scale-75 opacity-0"
                : "rotate-0 scale-100 opacity-100"
            }`}
          >
            <path d="M20.5 11.3c0 4.1-3.8 7.5-8.5 7.5-.97 0-1.9-.15-2.77-.42L4.2 20.2l1.35-3.9a7.2 7.2 0 0 1-2.05-5c0-4.1 3.8-7.5 8.5-7.5s8.5 3.4 8.5 7.5Z" />
            <g
              fill="currentColor"
              stroke="none"
              className="opacity-60 transition-opacity duration-300 group-hover:opacity-100"
            >
              <circle cx="8.4" cy="11.3" r="1" />
              <circle cx="12" cy="11.3" r="1" />
              <circle cx="15.6" cy="11.3" r="1" />
            </g>
          </svg>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            aria-hidden
            className={`absolute inset-0 h-6 w-6 transition-all duration-300 motion-reduce:transition-none ${
              open
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-75 opacity-0"
            }`}
          >
            <path d="M7 7l10 10M17 7 7 17" />
          </svg>
        </span>
      </button>
    </>
  );
}
