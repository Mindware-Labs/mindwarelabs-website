"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { BrainModel, CAMERA } from "./BrainModel";
import type { Slot } from "@/lib/atlas";

export default function BrainCanvas({
  separate,
  focus,
  slots,
  diameter,
  stretch,
}: {
  /** 0 = volumen íntegro, 1 = seis lóbulos separados. */
  separate: MotionValue<number>;
  /** Ranura enfocada, o −1. */
  focus: MotionValue<number>;
  slots: readonly Slot[];
  diameter: number;
  stretch: readonly [number, number];
}) {
  /* Solo se monta con ssr:false, así que window ya existe en el primer render
     y frameloop puede decidirse antes de crear el contexto WebGL. */
  const [reducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  /* Nadie dibuja para una pantalla que no está mirando.

     Sin esta puerta, 8.625 puntos, 4.500 aristas y ~550 señales se seguían
     rasterizando con la sección fuera del viewport y con la pestaña en segundo
     plano, indefinidamente. Es la clase de coste que no se nota en el
     escritorio de quien lo programa y se lleva la batería de un teléfono. */
  const hostRef = useRef<HTMLDivElement>(null);
  const invalidateRef = useRef<(() => void) | null>(null);
  const [awake, setAwake] = useState(false);

  /* Al volver de "never" hay que pedir un fotograma a mano: nadie lo hace por
     ti, y con movimiento reducido —que corre en "demand"— la sección se
     quedaría en negro hasta que algo más disparase un repintado. */
  useEffect(() => {
    if (awake) invalidateRef.current?.();
  }, [awake]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let onScreen = false;
    const sync = () => setAwake(onScreen && !document.hidden);

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: "120px" },
    );
    observer.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={hostRef} className="absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        /* Cámara casi ortográfica: encuadre y racional en CAMERA (BrainModel).
           Con la cámara cerca, la perspectiva hinchaba la mitad delantera de la
           nube y el giro descentraba el cerebro respecto al anillo. */
        camera={{
          position: [0, 0, CAMERA.z],
          fov: CAMERA.fov,
          near: CAMERA.near,
          far: CAMERA.far,
        }}
        /* El material es propio y no reacciona a luces, así que no hay ninguna
           en la escena: todo el modelado de luz vive en el shader. */
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
        /* Con movimiento reducido no hay reloj que animar, así que solo se
           repinta cuando algo cambia; BrainModel llama a invalidate() al mover
           la separación o el foco. Sin eso el atlas se quedaba congelado. */
        frameloop={!awake ? "never" : reducedMotion ? "demand" : "always"}
        onCreated={({ invalidate }) => {
          invalidateRef.current = invalidate;
        }}
      >
        <Suspense fallback={null}>
          <BrainModel
            separate={separate}
            focus={focus}
            slots={slots}
            diameter={diameter}
            stretch={stretch}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
