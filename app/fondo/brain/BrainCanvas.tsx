"use client";

import { Suspense, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { type BufferAttribute, DoubleSide, Euler, FileLoader, type Group, Matrix4, type Mesh, type ShaderMaterial, Vector2, Vector3, Vector4 } from "three";
import { buildBrainGeometry } from "./brain-geometry";
import {
  particlesFragment,
  particlesVertex,
  ribbonsFragment,
  ribbonsVertex,
  RIPPLE_SLOTS,
  shadowFragment,
  shadowVertex,
  SIGNAL_SLOTS,
  sparksFragment,
  sparksVertex,
} from "./brain-shaders";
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

const CAMERA = { position: [0, 0, 3.25] as [number, number, number], fov: 25.8, near: 0.1, far: 10 };
const POSE = { x: 0.097, y: 0.03, pitch: 0.32, yaw: -0.76, roll: 0.065 };
const DPR: [number, number] = [1, 2];
const CONTEXT = { alpha: true, antialias: true };
const POINTS = "/media/hero/brain-points.bin";
/* Sombra: centro, tamaño y opacidad en reposo, en unidades de mundo. */
const SHADOW = { y: -0.565, size: [0.94, 0.15] as [number, number], strength: 0.34 };

/* Dirección hacia la cámara en el espacio del modelo, con la pose de reposo. */
const TOWARD = new Vector3(0, 0, 1)
  .applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(POSE.pitch, POSE.yaw, POSE.roll)).invert())
  .toArray();

/* ── Partitura ───────────────────────────────────────────────────────────
   Todo lo que se mueve solo es función pura del tiempo. El fotograma
   estático es el instante REST_TIME y la escena arranca en ese mismo
   instante, así que el relevo de la imagen al lienzo no se nota. */
const REST_TIME = 64;
/* Señales: sale una cada SIGNAL_PERIOD y recorre su traza a SIGNAL_SPEED. Al
   llegar al terminal abre una onda sobre la corteza. */
const SIGNAL_PERIOD = 0.85;
const SIGNAL_SPEED = 0.46;
const SIGNAL_TAIL = 0.17;
const RIPPLE_SPEED = 0.34;
const RIPPLE_LIFE = 1.3;
const RIPPLE_WIDTH = 0.034;
/* Barrido: un frente recorre el cerebro de la frente a la nuca, de principio
   a fin. El primero sale al poco de encenderse la escena. */
const SWEEP_PERIOD = 17;
const SWEEP_DELAY = 0.5;
const SWEEP_DURATION = 2.3;
const SWEEP_ORIGIN = 2.6;
const SWEEP_REACH = 0.78;
/* Pulsación: la onda nace en el punto de la corteza que se toca. */
const TAP_SLOTS = 2;
const TAP_SPEED = 0.5;
const TAP_LIFE = 1.7;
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

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function Brain({
  pointer,
  running,
  onReady,
  onContextLost,
}: BrainCanvasProps & { onReady: () => void; onContextLost: () => void }) {
  const data = useLoader(FileLoader, POINTS, (loader) => loader.setResponseType("arraybuffer"));
  const geometry = useMemo(() => buildBrainGeometry(data as ArrayBuffer, TOWARD), [data]);
  /* Orden fijo y sin repeticiones seguidas: cada señal toma la traza siguiente. */
  const sequence = useMemo(() => {
    const order = Array.from({ length: geometry.traceCount }, (_, index) => index);
    for (let i = order.length - 1, seed = 7; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const j = seed % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }, [geometry]);
  /* Cada material tiene sus propios uniformes y la escena los actualiza a
     través de la referencia de cada uno. */
  const particleUniforms = useMemo(
    () => ({
      uHeight: { value: 1 },
      uTime: { value: REST_TIME },
      uLens: { value: new Vector4(0, 0, 0, 1) },
      uRipples: { value: new Float32Array(RIPPLE_SLOTS * 4) },
      uRippleShape: { value: new Float32Array(RIPPLE_SLOTS * 2) },
    }),
    [],
  );
  const ribbonUniforms = useMemo(
    () => ({
      uResolution: { value: new Vector2(1, 1) },
      uPixelRatio: { value: 1 },
      uSignals: { value: new Float32Array(SIGNAL_SLOTS * 4) },
    }),
    [],
  );
  const sparkUniforms = useMemo(() => ({ uHeight: { value: 1 } }), []);
  const shadowUniforms = useMemo(() => ({ uStrength: { value: SHADOW.strength } }), []);
  const sparks = useMemo(
    () => ({ position: new Float32Array(SIGNAL_SLOTS * 3), gain: new Float32Array(SIGNAL_SLOTS) }),
    [],
  );
  const group = useRef<Group>(null);
  const shadowMesh = useRef<Mesh>(null);
  const particleMaterial = useRef<ShaderMaterial>(null);
  const ribbonMaterial = useRef<ShaderMaterial>(null);
  const sparkMaterial = useRef<ShaderMaterial>(null);
  const shadowMaterial = useRef<ShaderMaterial>(null);
  const sparkPosition = useRef<BufferAttribute>(null);
  const sparkGain = useRef<BufferAttribute>(null);
  const motion = useRef({
    time: REST_TIME,
    tiltX: { value: 0, speed: 0 },
    tiltY: { value: 0, speed: 0 },
    lensX: { value: 0, speed: 0 },
    lensY: { value: 0, speed: 0 },
    lens: 0,
    seenTaps: -1,
    nextTap: 0,
    taps: Array.from({ length: TAP_SLOTS }, () => ({ x: 0, y: 0, z: 0, start: -Infinity })),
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
    const ribbon = ribbonMaterial.current?.uniforms as typeof ribbonUniforms | undefined;
    const spark = sparkMaterial.current?.uniforms as typeof sparkUniforms | undefined;
    const shadow = shadowMaterial.current?.uniforms as typeof shadowUniforms | undefined;
    const sparkPositions = sparkPosition.current;
    const sparkGains = sparkGain.current;
    if (!particle || !ribbon || !spark || !shadow || !sparkPositions || !sparkGains) return;
    const state = motion.current;
    const ratio = gl.getPixelRatio();
    const aspect = size.width / size.height;
    const height = size.height * ratio;
    particle.uHeight.value = height;
    spark.uHeight.value = height;
    ribbon.uResolution.value.set(size.width * ratio, height);
    ribbon.uPixelRatio.value = ratio;

    if (running) {
      const dt = Math.min(delta, 0.05);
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

    /* Señales y la onda que abre cada una al llegar. */
    const ripples = particle.uRipples.value;
    const shapes = particle.uRippleShape.value;
    const signals = ribbon.uSignals.value;
    const latest = Math.floor(time / SIGNAL_PERIOD);
    for (let slot = 0; slot < SIGNAL_SLOTS; slot++) {
      const order = latest - slot;
      const trace = sequence[((order % sequence.length) + sequence.length) % sequence.length];
      const length = geometry.traceLengths[trace];
      const travelled = (time - order * SIGNAL_PERIOD) * SIGNAL_SPEED;
      const head = travelled / length;
      const gain = smooth(0, 0.05, travelled) * (1 - smooth(1, 1 + (SIGNAL_TAIL * 2.5) / length, head));
      signals[slot * 4] = trace;
      signals[slot * 4 + 1] = head;
      signals[slot * 4 + 2] = SIGNAL_TAIL / length;
      signals[slot * 4 + 3] = gain;

      /* Cuenta que marca la cabeza, interpolada sobre la curva. */
      const curve = geometry.traceCurves[trace];
      const travel = geometry.traceTravel[trace];
      const reached = Math.min(travelled, length);
      let sample = 1;
      while (sample < travel.length - 1 && travel[sample] < reached) sample++;
      const span = travel[sample] - travel[sample - 1] || 1;
      const mix = Math.min(1, Math.max(0, (reached - travel[sample - 1]) / span));
      for (let axis = 0; axis < 3; axis++) {
        const from = curve[(sample - 1) * 3 + axis];
        sparkPositions.array[slot * 3 + axis] = from + (curve[sample * 3 + axis] - from) * mix;
      }
      sparkGains.array[slot] = smooth(0, 0.05, travelled) * (1 - smooth(0.985, 1.02, head));

      const age = time - order * SIGNAL_PERIOD - length / SIGNAL_SPEED;
      ripples.set(geometry.traceEnds.subarray(trace * 3, trace * 3 + 3), slot * 4);
      ripples[slot * 4 + 3] = Math.max(0, age) * RIPPLE_SPEED;
      shapes[slot * 2] = RIPPLE_WIDTH;
      shapes[slot * 2 + 1] = age > 0 ? smooth(0, 0.12, age) * (1 - smooth(0.2, RIPPLE_LIFE, age)) * 0.95 : 0;
    }
    sparkPositions.needsUpdate = true;
    sparkGains.needsUpdate = true;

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
        if (dx * dx + dy * dy < TAP_RADIUS * TAP_RADIUS && scratch.z < nearest) {
          nearest = scratch.z;
          best = i;
        }
      }
      if (best >= 0) {
        const tap = state.taps[state.nextTap];
        state.nextTap = (state.nextTap + 1) % TAP_SLOTS;
        tap.x = geometry.nodes[best];
        tap.y = geometry.nodes[best + 1];
        tap.z = geometry.nodes[best + 2];
        tap.start = time;
      }
    }
    for (let index = 0; index < TAP_SLOTS; index++) {
      const tap = state.taps[index];
      const slot = SIGNAL_SLOTS + index;
      const age = time - tap.start;
      ripples[slot * 4] = tap.x;
      ripples[slot * 4 + 1] = tap.y;
      ripples[slot * 4 + 2] = tap.z;
      ripples[slot * 4 + 3] = Math.max(0, age) * TAP_SPEED;
      shapes[slot * 2] = 0.038;
      shapes[slot * 2 + 1] = age < TAP_LIFE ? (1 - smooth(0.15, TAP_LIFE, age)) * 1.15 : 0;
    }

    /* Barrido de la frente (+z) a la nuca (−z): una onda con el centro lejos
       cruza el cerebro casi como un plano. */
    const sweepSlot = SIGNAL_SLOTS + TAP_SLOTS;
    const sweepAge = (((drift - SWEEP_DELAY) % SWEEP_PERIOD) + SWEEP_PERIOD) % SWEEP_PERIOD;
    const sweeping = drift >= SWEEP_DELAY && sweepAge < SWEEP_DURATION;
    const progress = sweepAge / SWEEP_DURATION;
    ripples[sweepSlot * 4] = 0.1;
    ripples[sweepSlot * 4 + 1] = 0.25;
    ripples[sweepSlot * 4 + 2] = SWEEP_ORIGIN;
    ripples[sweepSlot * 4 + 3] = SWEEP_ORIGIN - SWEEP_REACH + progress * SWEEP_REACH * 2;
    shapes[sweepSlot * 2] = 0.085;
    shapes[sweepSlot * 2 + 1] = sweeping ? smooth(0, 0.15, progress) * (1 - smooth(0.8, 1, progress)) * 0.8 : 0;

    if (group.current) {
      const x = state.tiltX.value;
      const y = state.tiltY.value;
      group.current.rotation.set(
        POSE.pitch + y * 0.15,
        POSE.yaw + x * 0.22 + Math.sin(drift * 0.33) * 0.07,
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
          </bufferGeometry>
          <shaderMaterial ref={particleMaterial} uniforms={particleUniforms} vertexShader={particlesVertex} fragmentShader={particlesFragment} transparent depthWrite={false} depthTest={false} />
        </points>
        <mesh renderOrder={2} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[geometry.ribbons.position, 3]} />
            <bufferAttribute attach="attributes-aPrevious" args={[geometry.ribbons.previous, 3]} />
            <bufferAttribute attach="attributes-aNext" args={[geometry.ribbons.next, 3]} />
            <bufferAttribute attach="attributes-aNormal" args={[geometry.ribbons.normal, 3]} />
            <bufferAttribute attach="attributes-aParam" args={[geometry.ribbons.param, 4]} />
            <bufferAttribute attach="index" args={[geometry.ribbons.index, 1]} />
          </bufferGeometry>
          <shaderMaterial ref={ribbonMaterial} uniforms={ribbonUniforms} vertexShader={ribbonsVertex} fragmentShader={ribbonsFragment} side={DoubleSide} transparent depthWrite={false} depthTest={false} />
        </mesh>
        <points renderOrder={3} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute ref={sparkPosition} attach="attributes-position" args={[sparks.position, 3]} />
            <bufferAttribute ref={sparkGain} attach="attributes-aGain" args={[sparks.gain, 1]} />
          </bufferGeometry>
          <shaderMaterial ref={sparkMaterial} uniforms={sparkUniforms} vertexShader={sparksVertex} fragmentShader={sparksFragment} transparent depthWrite={false} depthTest={false} />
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
