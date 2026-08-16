"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ACCENTS,
  DESKTOP_DIAMETER,
  DESKTOP_SLOTS,
  DESKTOP_STRETCH,
  DESKTOP_TEXT_WIDTH,
  MOBILE_DIAMETER,
  MOBILE_SLOTS,
  MOBILE_STRETCH,
  MOBILE_TEXT_LEFT,
  WEIGHT_FLOOR,
  emptyStage,
} from "@/lib/atlas";
import type { Service, ServiceCopy } from "@/lib/translations";

const BrainCanvas = dynamic(() => import("@/components/BrainCanvas"), {
  ssr: false,
  loading: () => null,
});

/* ─────────────────────────────────────────────────────────────────────────
   La lámina de disección: las seis piezas y sus seis textos, a la vez.

   Es la versión de la sección para quien ha pedido MENOS MOVIMIENTO. El
   recorrido (§ AtlasWalk) cuenta lo mismo paso a paso, y contarlo paso a paso
   exige exactamente lo que aquí no se puede usar: una sección que se fija en
   pantalla y una escena que se mueve con el scroll. Así que no se degrada el
   recorrido, se ofrece la otra lectura completa: el atlas ya abierto, con las
   seis capacidades escritas enteras desde el primer fotograma. No hay nada que
   desplegar, ni que scrollear, ni que descubrir.

   El puntero solo añade énfasis: la pieza señalada sube a pleno brillo y las
   otras cinco bajan a un suelo —nunca se apagan, es una invariante del shader—.
   Como no esconde nada, no hace falta que sea un control.

   La caja tiene proporción fija y las seis ranuras son fracciones de ella
   (lib/atlas.ts). El CSS las usa como porcentajes y el shader las convierte a
   NDC, así que la pieza y su texto caen en el mismo sitio sin medir nada en
   tiempo de ejecución. El texto vive FUERA del corredor por el que están las
   piezas, y como todas las fibras unen piezas y el corredor es convexo,
   ninguna fibra puede cruzar una columna de texto. El contraste no depende de
   un velo: es geometría.
   ───────────────────────────────────────────────────────────────────────── */

/* Colocación en la rejilla, escrita a mano y no compuesta: Tailwind necesita
   ver la clase entera en el archivo para generarla. En móvil los seis rótulos
   bajan por la columna derecha; en escritorio alternan flanco y comparten fila
   de dos en dos. */
const PLACEMENT = [
  "col-start-2 row-start-1 lg:col-start-1 lg:row-start-1",
  "col-start-2 row-start-2 lg:col-start-3 lg:row-start-1",
  "col-start-2 row-start-3 lg:col-start-1 lg:row-start-2",
  "col-start-2 row-start-4 lg:col-start-3 lg:row-start-2",
  "col-start-2 row-start-5 lg:col-start-1 lg:row-start-3",
  "col-start-2 row-start-6 lg:col-start-3 lg:row-start-3",
] as const;

function CapabilityPlate({
  service,
  index,
  focused,
  onEnter,
  problemLabel,
}: {
  service: Service;
  index: number;
  focused: boolean;
  onEnter: (index: number) => void;
  problemLabel: string;
}) {
  const accent = ACCENTS[index];
  const right = index % 2 === 1;

  return (
    <article
      onPointerEnter={() => onEnter(index)}
      /* Sin onClick ni role: no hay nada detrás que activar. El puntero
         subraya, no revela. */
      className={`pointer-events-auto self-center ${PLACEMENT[index]} ${
        right ? "lg:text-right" : ""
      }`}
    >
      {/* Ninguna de estas piezas atenúa su color para marcar el reposo. Medido
          sobre #0d0214: el kicker al 66% del acento se queda en 2.95:1 con
          #8F6BFF y en 3.39:1 con #748BFF, y el numeral al 32% de blanco en
          2.74:1 — por debajo de AA los tres. La diferencia entre reposo y foco
          la llevan la guía, el título y el propio lóbulo, que es donde puede
          costar contraste sin que nadie pierda una palabra. */}
      <div className={`flex items-center gap-2.5 ${right ? "lg:flex-row-reverse" : ""}`}>
        <span
          className="font-mono text-[0.6875rem] tabular-nums tracking-[0.14em] transition-colors duration-500"
          style={{ color: focused ? "#FFFFFF" : "rgba(255,255,255,0.55)" }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className="text-[0.6875rem] font-semibold uppercase leading-[1.3] tracking-[0.13em]"
          style={{ color: accent }}
        >
          {service.kicker}
        </span>
        {/* Guía: el trazo corto que en una lámina anatómica va del rótulo a la
            pieza. Apunta al corredor, y por eso cambia de lado con la columna. */}
        <span
          aria-hidden
          className="hidden h-px flex-1 transition-opacity duration-500 lg:block"
          style={{
            background: right
              ? `linear-gradient(270deg, ${accent}, transparent)`
              : `linear-gradient(90deg, ${accent}, transparent)`,
            opacity: focused ? 0.9 : 0.28,
          }}
        />
      </div>

      <h3
        className={`mt-1.5 text-[clamp(0.9375rem,1.3vw,1.15rem)] font-semibold leading-[1.2] tracking-[-0.02em] transition-colors duration-500 ${
          focused ? "text-white" : "text-white/86"
        }`}
      >
        {service.title}
      </h3>

      <p
        /* Medio punto menos en móvil: la columna mide 208 px y cada línea que
           se ahorra son 18 px sobre seis filas. Sigue muy por encima de AA
           (9.3:1) y del mínimo de cuerpo legible. */
        className={`mt-2 text-[0.78125rem] leading-[1.42] transition-colors duration-500 lg:text-[0.8125rem] ${
          focused ? "text-white/82" : "text-white/68"
        }`}
      >
        {service.solution}
      </p>

      <p
        className={`mt-2 text-[0.71875rem] leading-[1.42] transition-colors duration-500 lg:text-[0.75rem] ${
          focused ? "text-white/72" : "text-white/56"
        }`}
      >
        <span
          className="mr-1.5 font-semibold uppercase tracking-[0.1em]"
          style={{ color: accent }}
        >
          {problemLabel}
        </span>
        {service.problem}
      </p>
    </article>
  );
}

export default function AtlasStatic({
  copy,
  isDesktop,
}: {
  copy: ServiceCopy;
  /** null hasta que se resuelve la consulta de medios. */
  isDesktop: boolean | null;
}) {
  const mobile = isDesktop === false;

  /* La escena nace ya abierta: las seis piezas en sus ranuras, con su color y
     a pleno brillo. Es un objeto mutable y no estado de React porque lo lee el
     bucle de dibujo, no el árbol. */
  const stage = useRef(
    (() => {
      const s = emptyStage();
      s.lift.fill(1);
      s.tint.fill(1);
      return s;
    })(),
  );
  const invalidate = useRef<(() => void) | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  /* La lámina y la espina son la misma idea girada, y lo único que cambia
     entre ellas son estos números. */
  useEffect(() => {
    const s = stage.current;
    const slots = mobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
    const stretch = mobile ? MOBILE_STRETCH : DESKTOP_STRETCH;
    slots.forEach((slot, i) => {
      s.slots[i].x = slot.x;
      s.slots[i].y = slot.y;
    });
    s.diameter = mobile ? MOBILE_DIAMETER : DESKTOP_DIAMETER;
    s.stretch[0] = stretch[0];
    s.stretch[1] = stretch[1];
    invalidate.current?.();
  }, [mobile]);

  const setFocused = useCallback((index: number) => {
    const weight = stage.current.weight;
    for (let i = 0; i < 6; i++) {
      weight[i] = index < 0 || i === index ? 1 : WEIGHT_FLOOR;
    }
    /* El bucle corre bajo demanda: sin esta petición el énfasis no llegaría a
       dibujarse nunca. */
    invalidate.current?.();
    setFocusedIndex((current) => (current === index ? current : index));
  }, []);

  return (
    /* Proporción fija y en CSS: las ranuras son fracciones de esta caja, así
       que su alto no puede depender del contenido, y tiene que salir ya
       correcto del servidor para que el móvil no dé un salto al hidratar. Los
       mismos números viven en lib/atlas.ts (*_ASPECT). */
    <div
      onPointerLeave={() => setFocused(-1)}
      /* El tope de 24rem es para la espina, no para el teléfono: su alto es una
         proporción del ancho, así que sin tope una tableta de 820 px la
         estiraba a 3.066 px de caja con 125 px de texto por fila —medido—, y de
         paso inflaba los lóbulos, que también miden en fracciones del ancho. */
      className="relative mx-auto mt-8 aspect-[1/4.05] w-full max-w-[24rem] lg:mt-10 lg:aspect-[1/0.62] lg:max-w-none xl:aspect-[1/0.51]"
    >
      {isDesktop !== null && (
        <BrainCanvas stage={stage} invalidateRef={invalidate} />
      )}

      {/* Rejilla de rótulos. Seis filas en móvil, tres en escritorio: los
          centros de fila son exactamente las «y» de las ranuras, así que cada
          rótulo queda a la altura de su pieza por construcción. */}
      <div
        className="pointer-events-none absolute inset-0 grid grid-cols-[var(--atlas-text-left)_1fr] grid-rows-6 gap-x-4 lg:grid-cols-[var(--atlas-text)_1fr_var(--atlas-text)] lg:grid-rows-3"
        style={
          {
            "--atlas-text": `${DESKTOP_TEXT_WIDTH * 100}%`,
            "--atlas-text-left": `${MOBILE_TEXT_LEFT * 100}%`,
          } as React.CSSProperties
        }
      >
        {copy.items.map((service, index) => (
          <CapabilityPlate
            key={service.title}
            service={service}
            index={index}
            focused={focusedIndex === index}
            onEnter={setFocused}
            problemLabel={copy.theProblem}
          />
        ))}
      </div>
    </div>
  );
}
