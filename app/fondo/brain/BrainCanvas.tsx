"use client";

import { Suspense, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { type BufferAttribute, Euler, FileLoader, type Group, Matrix4, type Mesh, type ShaderMaterial, Vector3, Vector4 } from "three";
import { buildBrainGeometry } from "./brain-geometry";
import { particlesFragment, particlesVertex, shadowFragment, shadowVertex } from "./brain-shaders";
import styles from "./brain.module.css";

/* Estado del puntero que comparte el contenedor con la escena. `x` e `y` van
   de −1 a 1 sobre el visual, con `y` hacia abajo. Cada pulsación suma un
   `tap` y deja su posición. */
export type BrainPointer = {
  x: number;
  y: number;
  inside: boolean;
  taps: number;
  tapX: number;
  tapY: number;
};

type BrainCanvasProps = {
  pointer: RefObject<BrainPointer>;
  running: boolean;
};

const CAMERA = { position: [0, 0, 3.25] as [number, number, number], fov: 26.7, near: 0.1, far: 10 };
const POSE = { x: 0.05, y: 0.046, pitch: 0.245, yaw: -0.95, roll: 0.066 };
/* Dos muestras por eje. El shader resuelve el borde de cada partícula
   sin un segundo suavizado MSAA del cuadrado que la contiene. */
const DPR = 2;
const CONTEXT = { alpha: true, antialias: false };
const POINTS = "/media/hero/brain-points.bin";
/* Sombra: centro, tamaño y opacidad en reposo, en unidades de mundo. */
const SHADOW = { y: -0.596, size: [1.22, 0.20] as [number, number], strength: 0.19 };

/* Proyección de reposo compartida con la nube para resolver el solapamiento
   entre puntos y ubicar los focos de actividad. */
const REST_VIEW = new Matrix4()
  .makeRotationFromEuler(new Euler(POSE.pitch, POSE.yaw, POSE.roll))
  .setPosition(POSE.x, POSE.y, -CAMERA.position[2]);
const FOCAL = 0.5 / Math.tan(CAMERA.fov * Math.PI / 360);

/* La pose y el impulso que ya está en curso al arrancar coinciden con
   la imagen estática. A partir de ahí cada visita tiene su propio ritmo. */
const REST_TIME = 64;
type Impulse = { start: number; x: number; y: number; reach: number };
const OPENING: Impulse = { start: -0.77, x: 0.34, y: 0.42, reach: 0.56 };
const REGIONS = [
  [0.53, 0.32], [0.72, 0.49], [0.62, 0.60], [0.26, 0.50],
  [0.42, 0.37], [0.64, 0.25], [0.77, 0.40], [0.50, 0.53],
  [0.33, 0.28], [0.68, 0.55], [0.47, 0.64], [0.34, 0.42],
] as const;

function nextImpulse(current: Impulse, previous: Impulse | null): Impulse {
  /* Alternar zonas visibles y variar el origen dentro de cada una cambia
     el recorrido por los pliegues incluso al volver a la misma zona. */
  const candidates = REGIONS.filter(([x, y]) =>
    Math.hypot(x - current.x, y - current.y) > 0.18 &&
    (!previous || Math.hypot(x - previous.x, y - previous.y) > 0.13)
  );
  const [x, y] = candidates[Math.floor(Math.random() * candidates.length)];
  /* Los dos canales se alternan. Al encadenar ráfagas, el primero debe
     terminar de apagarse (2,5 s en el shader) antes de reutilizarlo. */
  const earliest = Math.max(current.start + 0.94, previous ? previous.start + 2.5 : 0);
  return {
    start: earliest + Math.random() * (current.start + 2.32 - earliest),
    x: x + (Math.random() - 0.5) * 0.08,
    y: y + (Math.random() - 0.5) * 0.07,
    reach: 0.38 + Math.random() * 0.23,
  };
}

const TAP_RADIUS = 0.07;

const TILT_RATE = 10;
const LENS_RATE = 16;

const scratch = new Vector3();

type Spring = { value: number; speed: number };

/* Resorte críticamente amortiguado. Mantiene la velocidad al cambiar el destino. */
function follow(axis: Spring, target: number, delta: number, rate: number) {
  const decay = Math.exp(-rate * delta);
  const offset = axis.value - target;
  const tangent = axis.speed + rate * offset;
  axis.value = target + (offset + tangent * delta) * decay;
  axis.speed = (axis.speed - rate * tangent * delta) * decay;
}

function Brain({
  pointer,
  running,
  onReady,
  onContextLost,
}: BrainCanvasProps & { onReady: () => void; onContextLost: () => void }) {
  const data = useLoader(FileLoader, POINTS, (loader) => loader.setResponseType("arraybuffer"));
  const geometry = useMemo(() => buildBrainGeometry(data as ArrayBuffer, REST_VIEW.elements, FOCAL), [data]);
  const arrivalData = useMemo(() => new Uint8Array(geometry.particles.data.length).fill(255), [geometry]);
  const arrivalRef = useRef<BufferAttribute>(null);
  const particleUniforms = useMemo(() => ({
    uHeight: { value: 1 },
    uTime: { value: REST_TIME },
    uLens: { value: new Vector4(0, 0, 0, 1) },
    uAge: { value: new Float32Array(4) },
  }), []);
  const shadowUniforms = useMemo(() => ({ uStrength: { value: SHADOW.strength } }), []);
  const group = useRef<Group>(null);
  const shadowMesh = useRef<Mesh>(null);
  const particleMaterial = useRef<ShaderMaterial>(null);
  const shadowMaterial = useRef<ShaderMaterial>(null);
  const motion = useRef({
    time: REST_TIME,
    tiltX: { value: 0, speed: 0 },
    tiltY: { value: 0, speed: 0 },
    lensX: { value: 0, speed: 0 },
    lensY: { value: 0, speed: 0 },
    lens: 0,
    seenTaps: -1,
    nextTap: 0,
    previous: null as Impulse | null,
    upcoming: OPENING,
    nextSlot: 1,
    starts: [-Infinity, -Infinity, -Infinity, -Infinity],
  });
  const painted = useRef(false);
  const readyFrame = useRef(0);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  /* Con la escena en pausa el bucle va a demanda: se pide el primer fotograma. */
  useEffect(() => {
    invalidate();
  }, [invalidate, geometry]);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      cancelAnimationFrame(readyFrame.current);
      painted.current = false;
    };
  }, [canvas, onContextLost]);

  useFrame(({ size, gl, camera }, delta) => {
    const particle = particleMaterial.current?.uniforms as typeof particleUniforms | undefined;
    const shadow = shadowMaterial.current?.uniforms as typeof shadowUniforms | undefined;
    const arrival = arrivalRef.current;
    if (!particle || !shadow || !arrival) return;
    const state = motion.current;
    const aspect = size.width / size.height;
    particle.uHeight.value = size.height * gl.getPixelRatio();

    if (running) {
      const dt = painted.current ? Math.min(delta, 0.05) : 0;
      state.time += dt;
      follow(state.tiltX, pointer.current.x, dt, TILT_RATE);
      follow(state.tiltY, pointer.current.y, dt, TILT_RATE);
      /* La lente sigue al puntero mientras está encima. Al salir se apaga
         donde quedó, y al volver aparece ya en su sitio. */
      if (pointer.current.inside) {
        if (state.lens < 0.02) {
          state.lensX.value = pointer.current.x;
          state.lensY.value = -pointer.current.y;
          state.lensX.speed = 0;
          state.lensY.speed = 0;
        }
        follow(state.lensX, pointer.current.x, dt, LENS_RATE);
        follow(state.lensY, -pointer.current.y, dt, LENS_RATE);
      }
      state.lens += ((pointer.current.inside ? 1 : 0) - state.lens) * (1 - Math.exp(-5 * dt));
    }
    const time = state.time;
    const drift = time - REST_TIME;
    particle.uTime.value = time;
    particle.uLens.value.set(state.lensX.value, state.lensY.value, state.lens, aspect);

    /* Solo se suben datos nuevos a la GPU cuando nace un impulso. */
    if (drift >= state.upcoming.start) {
      const { start, x, y, reach } = state.upcoming;
      const slot = state.nextSlot;
      const delay = geometry.propagate(geometry.surfaceNode(x, y), reach);
      state.starts[slot] = start;
      geometry.writePulse(arrival.array as Uint8Array, slot, delay);
      arrival.needsUpdate = true;
      state.nextSlot = 1 - slot;
      const current = state.upcoming;
      state.upcoming = nextImpulse(current, state.previous);
      state.previous = current;
    }

    /* Pulsación: busca el punto visible más cercano bajo el puntero. */
    if (state.seenTaps < 0) state.seenTaps = pointer.current.taps;
    if (pointer.current.taps !== state.seenTaps && group.current) {
      state.seenTaps = pointer.current.taps;
      const tapX = pointer.current.tapX;
      const tapY = -pointer.current.tapY;
      let best = -1;
      let nearest = Infinity;
      for (let i = 0; i < geometry.nodes.length; i += 3) {
        scratch.fromArray(geometry.nodes, i).applyMatrix4(group.current.matrixWorld).project(camera);
        const dx = (scratch.x - tapX) * aspect;
        const dy = scratch.y - tapY;
        const distanceSq = dx * dx + dy * dy;
        const score = scratch.z + 1.6 * distanceSq;
        if (distanceSq < TAP_RADIUS * TAP_RADIUS && score < nearest) {
          nearest = score;
          best = i;
        }
      }
      if (best >= 0) {
        const slot = 2 + state.nextTap;
        state.nextTap = 1 - state.nextTap;
        state.starts[slot] = drift;
        geometry.writePulse(arrival.array as Uint8Array, slot, geometry.propagate(best / 3, 0.64));
        arrival.needsUpdate = true;
      }
    }
    for (let slot = 0; slot < state.starts.length; slot++) {
      particle.uAge.value[slot] = Math.min(3, drift - state.starts[slot]);
    }

    if (group.current) {
      const x = state.tiltX.value;
      const y = state.tiltY.value;
      group.current.rotation.set(
        POSE.pitch + y * 0.15,
        POSE.yaw + x * 0.22 + Math.sin(drift * 0.28) * 0.048,
        POSE.roll - x * 0.035,
      );
      const lift = Math.sin(drift * 0.7) * 0.012 - y * 0.018;
      group.current.position.set(POSE.x + x * 0.022, POSE.y + lift, 0);
      /* Al subir la pieza, la sombra se abre y se aclara. */
      if (shadowMesh.current) {
        shadowMesh.current.position.x = POSE.x + x * 0.03;
        shadowMesh.current.scale.setScalar(1 + lift * 3);
      }
      shadow.uStrength.value = SHADOW.strength * (1 - lift * 9);
    }

    if (!painted.current) {
      painted.current = true;
      readyFrame.current = requestAnimationFrame(onReady);
    }
  });

  return (
    <>
      <mesh ref={shadowMesh} renderOrder={0} position={[POSE.x, SHADOW.y, 0]}>
        <planeGeometry args={SHADOW.size} />
        <shaderMaterial ref={shadowMaterial} uniforms={shadowUniforms} vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false} depthTest={false} />
      </mesh>
      <group ref={group} position={[POSE.x, POSE.y, 0]} rotation={[POSE.pitch, POSE.yaw, POSE.roll]}>
        <points renderOrder={1} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[geometry.particles.position, 3]} />
            <bufferAttribute attach="attributes-normal" args={[geometry.particles.normal, 3]} />
            <bufferAttribute attach="attributes-aData" args={[geometry.particles.data, 4]} />
            <bufferAttribute ref={arrivalRef} attach="attributes-aArrival" args={[arrivalData, 4, true]} />
            <bufferAttribute attach="index" args={[geometry.particles.index, 1]} />
          </bufferGeometry>
          <shaderMaterial ref={particleMaterial} uniforms={particleUniforms} vertexShader={particlesVertex} fragmentShader={particlesFragment} transparent depthWrite={false} depthTest={false} />
        </points>
      </group>
    </>
  );
}

export default function BrainCanvas({ pointer, running }: BrainCanvasProps) {
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onContextLost = useCallback(() => setLost(true), []);

  if (lost) return null;

  return (
    <div className={`${styles.layer} ${styles.canvas}`} data-ready={ready ? "" : undefined}>
      <Canvas
        camera={CAMERA}
        dpr={DPR}
        frameloop={running ? "always" : "demand"}
        gl={CONTEXT}
        resize={{ debounce: 0 }}
      >
        <Suspense fallback={null}>
          <Brain pointer={pointer} running={running} onReady={onReady} onContextLost={onContextLost} />
        </Suspense>
      </Canvas>
    </div>
  );
}
