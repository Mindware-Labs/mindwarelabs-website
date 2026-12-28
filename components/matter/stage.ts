import {
  BufferAttribute, BufferGeometry, DataArrayTexture, Euler, FloatType, Group, Matrix4, Mesh, NearestFilter,
  PerspectiveCamera, PlaneGeometry, Points, RedFormat, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer,
} from "three";
import { writePulse } from "@/components/home/brain/brain-geometry";
import { particlesFragment, particlesVertex, shadowFragment, shadowVertex } from "@/components/home/brain/brain-shaders";
import { layerHeight, SHAPES, type ShapeName, TEXTURE_WIDTH } from "./shapes";
import { diveSpan, HANDOFF, pageTop, portalAt, turnAt } from "@/components/motion/scenes";
import { isDark, onThemeChange } from "@/lib/theme";
import type { WorkerReply, WorkerRequest } from "./worker";

/* Escenario único de partículas.

   El lienzo cubre la ventana y no se mueve. Cada sección declara un recuadro
   con `data-matter="<forma>"`; al desplazar la página, la nube interpola entre
   los recuadros vecinos y cambia de forma. `data-matter=""` marca un descanso
   donde la nube desaparece. `data-night` marca un fondo oscuro.

   El cerebro en reposo lo dibuja el hero (`components/home/brain`). La nube lo
   releva al empezar la inmersión, con el mismo modelo y la misma pose. */

/* La cámara encuadra el recuadro activo como si fuera todo el lienzo. Con la
   del hero, la escena coincide con el póster estático. */
const CAMERA = { z: 3.25, fov: 26.7 };
const POSE = { x: 0.05, y: 0.046, pitch: 0.245, yaw: -0.95, roll: 0.066 };
const SHADOW = { y: -0.596, size: [1.22, 0.2] as const, strength: 0.19 };
const REST_VIEW = new Matrix4().makeRotationFromEuler(new Euler(POSE.pitch, POSE.yaw, POSE.roll)).setPosition(POSE.x, POSE.y, -CAMERA.z);
const FOCAL = 0.5 / Math.tan((CAMERA.fov * Math.PI) / 360);
/* Un píxel del lienzo por píxel de pantalla: el disco ya trae su borde
   suavizado, y cualquier otra escala obliga al navegador a remuestrear y
   desenfoca el grano. */
const MAX_RATIO = 2;
const MAX_PIXELS = 6_000_000;
const REST_TIME = 64;

type Impulse = { start: number; x: number; y: number; reach: number };
const OPENING: Impulse = { start: -0.77, x: 0.34, y: 0.42, reach: 0.56 };
const REGIONS = [
  [0.53, 0.32], [0.72, 0.49], [0.62, 0.6], [0.26, 0.5], [0.42, 0.37], [0.64, 0.25],
  [0.77, 0.4], [0.5, 0.53], [0.33, 0.28], [0.68, 0.55], [0.47, 0.64], [0.34, 0.42],
] as const;

function nextImpulse(current: Impulse, previous: Impulse | null): Impulse {
  const candidates = REGIONS.filter(([x, y]) =>
    Math.hypot(x - current.x, y - current.y) > 0.18 && (!previous || Math.hypot(x - previous.x, y - previous.y) > 0.13));
  const [x, y] = candidates[Math.floor(Math.random() * candidates.length)];
  const earliest = Math.max(current.start + 0.94, previous ? previous.start + 2.5 : 0);
  return {
    start: earliest + Math.random() * (current.start + 2.32 - earliest),
    x: x + (Math.random() - 0.5) * 0.08,
    y: y + (Math.random() - 0.5) * 0.07,
    reach: 0.38 + Math.random() * 0.23,
  };
}

type Spring = { value: number; speed: number };
function follow(axis: Spring, target: number, delta: number, rate: number) {
  const decay = Math.exp(-rate * delta);
  const offset = axis.value - target;
  const tangent = axis.speed + rate * offset;
  axis.value = target + (offset + tangent * delta) * decay;
  axis.speed = (axis.speed - rate * tangent * delta) * decay;
}

const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Recuadro en coordenadas de documento. */
type Anchor = { element: HTMLElement; shape: number; left: number; top: number; size: number; middle: number };

const DESIGN = SHAPES.indexOf("design");

export type StageOptions = { canvas: HTMLCanvasElement; points: string; calm: boolean; light: boolean; onReady: () => void; onLost: () => void };

export async function createStage({ canvas, points, calm, light, onReady, onLost }: StageOptions) {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const ask = (request: WorkerRequest) => worker.postMessage(request);
  const brain = await new Promise<Extract<WorkerReply, { type: "brain" }>>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      if (data.type === "brain") resolve(data);
      else if (data.type === "failed") reject(new Error("Geometría no disponible"));
    };
    worker.onerror = reject;
    ask({ type: "start", options: { view: REST_VIEW.toArray(), focal: FOCAL, light, points, opening: OPENING } });
  }).catch((error) => {
    worker.terminate();
    throw error;
  });

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  /* Consultar errores obliga a esperar a la compilación. */
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const scene = new Scene();
  const camera = new PerspectiveCamera(CAMERA.fov, 1, 0.1, 10);
  camera.position.z = CAMERA.z;

  /* ── Nube ─────────────────────────────────────────────────────────── */
  const total = brain.data.length / 4;
  const geometry = new BufferGeometry();
  const arrival = new BufferAttribute(new Uint8Array(total * 4).fill(255), 4, true);
  geometry.setAttribute("position", new BufferAttribute(brain.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(brain.normal, 3));
  geometry.setAttribute("aData", new BufferAttribute(brain.data, 4));
  geometry.setAttribute("aArrival", arrival);
  geometry.setIndex(new BufferAttribute(brain.index, 1));

  const layer = TEXTURE_WIDTH * layerHeight(total);
  const texture = (data: Float32Array<ArrayBuffer>, format: typeof RGBAFormat | typeof RedFormat) => {
    const map = new DataArrayTexture(data, TEXTURE_WIDTH, layerHeight(total), SHAPES.length);
    map.format = format;
    map.type = FloatType;
    map.minFilter = map.magFilter = NearestFilter;
    map.needsUpdate = true;
    return map;
  };
  const place = texture(new Float32Array(layer * 4 * SHAPES.length), RGBAFormat);
  const grains = texture(new Float32Array(layer * SHAPES.length), RedFormat);
  const built = new Set([0]);

  const dark = { value: Number(isDark()) };
  const night = { value: new Vector4(-1, -1, -1, -1) };
  const uniforms = {
    uHeight: { value: 1 }, uTime: { value: REST_TIME }, uAge: { value: new Float32Array(4) },
    uLens: { value: new Vector4(0, 0, 0, 1) }, uZoom: { value: 1 },
    uPlace: { value: place }, uGrains: { value: grains }, uForms: { value: new Vector2(0, 0) },
    uMix: { value: 0 }, uFade: { value: 1 }, uGrain: { value: light ? 1.55 : 1 },
    uBurst: { value: new Vector3(0, 0, 9) }, uFormView: { value: new Matrix4() }, uNight: night,
    uRoom: { value: 0 }, uDark: dark, uDive: { value: 0 }, uPortal: { value: new Vector3(0, 0, 0) },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: particlesVertex, fragmentShader: particlesFragment, transparent: true, depthWrite: false, depthTest: false });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 1;
  const group = new Group();
  group.add(cloud);
  const shadowUniforms = { uStrength: { value: SHADOW.strength }, uNight: night };
  const shadow = new Mesh(new PlaneGeometry(...SHADOW.size), new ShaderMaterial({ uniforms: shadowUniforms, vertexShader: shadowVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false, depthTest: false }));
  shadow.position.y = SHADOW.y;
  scene.add(shadow, group);

  /* ── Medidas ──────────────────────────────────────────────────────── */
  let width = 1, height = 1, ratio = 1, quality = 1, stacked = false;
  let anchors: Anchor[] = [];
  let bands: [number, number][] = [];
  /* Sala de Proceso: fondos seguidos que cambian con toda la ventana. */
  let room: { element: HTMLElement; top: number; stages: { top: number; dark: number }[] } | null = null;
  let dive: { start: number; hold: number } | null = null;
  const measure = () => {
    width = window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    stacked = window.matchMedia("(orientation: portrait), (width < 56rem)").matches;
    ratio = Math.min(MAX_RATIO, Math.max(1, window.devicePixelRatio), Math.sqrt(MAX_PIXELS / (width * height))) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    const { scrollX, scrollY } = window;
    const scene = diveSpan();
    dive = scene && scene.hold > 1 ? { start: scene.start, hold: scene.hold } : null;
    /* Con el hero fijo, medir como si la página estuviera al principio. */
    const pinned = scene ? scene.pinned.getBoundingClientRect().top + scrollY - pageTop(scene.pinned.parentElement!) : 0;
    anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-matter]"), (element) => {
      const box = element.getBoundingClientRect();
      const name = element.dataset.matter as ShapeName | "";
      const size = Math.min(box.width, box.height);
      const shift = scene?.pinned.contains(element) ? scrollY - pinned : scrollY;
      return {
        element,
        /* Sin inmersión, el cerebro del hero no necesita relevo. */
        shape: name && (name !== "brain" || dive) ? SHAPES.indexOf(name) : -1,
        size,
        left: box.left + scrollX + (box.width - size) / 2,
        top: box.top + shift + (box.height - size) / 2,
        middle: box.top + shift + box.height / 2,
      };
    }).filter(({ size }) => size > 0).sort((a, b) => a.middle - b.middle);
    bands = Array.from(document.querySelectorAll("[data-night]:not([data-night=dive])"), (element) => {
      const top = pageTop(element);
      return [top, top + element.getBoundingClientRect().height] as [number, number];
    }).reduce<[number, number][]>((joined, band) => {
      const previous = joined.at(-1);
      if (previous && band[0] - previous[1] < 2) previous[1] = band[1];
      else joined.push(band);
      return joined;
    }, []);
    const hall = document.querySelector<HTMLElement>("[data-room]");
    const stages = Array.from(hall?.querySelectorAll<HTMLElement>("li") ?? [], (element) => ({ top: pageTop(element), dark: Number(element.dataset.night !== undefined) }));
    room = hall && { element: hall, top: pageTop(hall), stages: [...stages, { top: pageTop(hall) + hall.offsetHeight, dark: 0 }] };
    wake();
  };

  /* Oscuridad de la sala, de 0 a 1; nada si no está activa o a la vista. */
  const roomLight = (scroll: number) => {
    if (room?.element.dataset.roomed === undefined || room.top - scroll > height) return null;
    return room.stages.slice(1).reduce((dark, stage) => lerp(dark, stage.dark, turnAt((stage.top - scroll) / height)), room.stages[0].dark);
  };

  /* Forma, recuadro y presencia para el desplazamiento actual. */
  const locate = () => {
    const y = window.scrollY;
    const focus = y + height / 2;
    /* Inmersión: el cerebro va al centro, se abre y la cámara lo atraviesa. */
    if (dive && y < dive.start + dive.hold + height * 0.7) {
      const brain = anchors[0];
      const depth = Math.min(1, Math.max(0, (y - dive.start) / dive.hold));
      const center = ramp(HANDOFF / 2, 0.36, depth);
      const top = brain.top - Math.min(y, dive.start);
      return {
        live: null, from: 0, to: 0, mix: 0, dive: depth,
        left: lerp(brain.left, (width - brain.size) / 2, center), top: lerp(top, (window.innerHeight - brain.size) / 2, center),
        /* Queda un polvo tenue tras el título de Servicios. */
        size: brain.size, fade: ramp(0, HANDOFF * 0.4, depth) * (1 - 0.62 * ramp(0.66, 0.98, depth)) * (1 - ramp(0.1, 0.65, (y - dive.start - dive.hold) / height)),
      };
    }
    let i = 0;
    while (i < anchors.length - 1 && anchors[i + 1].middle <= focus) i++;
    const a = anchors[i];
    const b = anchors[i + 1] ?? a;
    let u = a === b ? 0 : Math.min(1, Math.max(0, (focus - a.middle) / (b.middle - a.middle)));
    if (a.shape < 0 || b.shape < 0) {
      const solid = a.shape < 0 ? b : a;
      const near = a.shape < 0 ? 1 - u : u;
      const span = Math.abs(b.middle - a.middle) / height;
      const fade = solid.shape < 0 ? 0 : 1 - ramp(0.3, 0.6, near * span);
      return { live: fade > 0.5 ? solid.element : null, from: solid.shape, to: solid.shape, mix: 0, dive: 0, left: solid.left, top: solid.top - y, size: solid.size, fade };
    }
    if (calm) u = u < 0.5 ? 0 : 1;
    /* En columna hay texto entre dos recuadros: la nube se deshace en el
       primero y se rehace en el segundo, sin cruzarlo; en los recuadros sin
       nube queda la imagen fija. A lo ancho, el tramo
       lineal la mantiene quieta en pantalla. */
    const travel = stacked ? Number(u >= 0.5) : u;
    /* La figura está entera casi todo el recorrido: el cambio ocupa el centro. */
    const mix = stacked ? ramp(0.3, 0.7, u) : ramp(0.34, 0.66, u);
    return {
      live: u < 0.36 ? a.element : u > 0.64 ? b.element : null,
      from: a.shape, to: b.shape, mix, dive: 0,
      left: lerp(a.left, b.left, stacked ? travel : ramp(0.32, 0.68, u)),
      top: lerp(a.top, b.top, travel) - y,
      size: lerp(a.size, b.size, stacked ? travel : ramp(0.32, 0.68, u)),
      fade: stacked ? 1 - ramp(0.24, 0.46, u) + ramp(0.54, 0.76, u) : 1,
    };
  };

  /* ── Puntero ──────────────────────────────────────────────────────── */
  const pointer = { x: 0, y: 0, inside: false };
  let tap: { x: number; y: number } | null = null;
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = (event.clientX / width) * 2 - 1;
    pointer.y = 1 - (event.clientY / height) * 2;
    pointer.inside = true;
  };
  const onLeave = () => { pointer.inside = false; };
  const onDown = (event: PointerEvent) => {
    if (event.button === 0) tap = { x: (event.clientX / width) * 2 - 1, y: 1 - (event.clientY / height) * 2 };
  };

  /* ── Bucle ────────────────────────────────────────────────────────── */
  const state = {
    time: REST_TIME, tiltX: { value: 0, speed: 0 }, tiltY: { value: 0, speed: 0 },
    lensX: { value: 0, speed: 0 }, lensY: { value: 0, speed: 0 }, lens: 0,
    burst: 9, previous: null as Impulse | null, upcoming: OPENING, delays: brain.opening as Uint8Array | null, slot: 1, tapSlot: 0,
    starts: [-Infinity, -Infinity, -Infinity, -Infinity],
  };
  const scratch = new Vector3();
  const tilt = new Euler();
  let live: HTMLElement | null = null;
  let frame = 0, last = 0, painted = false, slow = 0, disposed = false, stale = true;

  /* Sube a la GPU lo que haya llegado mientras la nube descansa. Sin esto, la
     geometría y las formas esperaban al primer desplazamiento y lo frenaban. */
  const warm = () => {
    stale = false;
    uniforms.uFade.value = 0;
    shadow.visible = false;
    renderer.render(scene, camera);
  };

  /* Respuestas del hilo de geometría: formas (una capa cada una) e impulsos.
     Con `id` 0 son espontáneos; con 1, del puntero. */
  worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
    if (data.type === "shape") {
      (place.image.data as Float32Array).set(data.place, data.index * layer * 4);
      (grains.image.data as Float32Array).set(data.grains, data.index * layer);
      for (const map of [place, grains]) {
        map.addLayerUpdate(data.index);
        map.needsUpdate = true;
      }
      built.add(data.index);
      stale = true;
      wake();
    } else if (data.type === "pulse") {
      if (data.id % 2 === 0) state.delays = data.delays;
      else {
        const slot = 2 + state.tapSlot;
        state.tapSlot = 1 - state.tapSlot;
        state.starts[slot] = state.time - REST_TIME;
        writePulse(arrival.array as Uint8Array, slot, data.delays);
        arrival.needsUpdate = true;
      }
    }
  };

  function render(now: number) {
    frame = 0;
    if (disposed || !anchors.length) return;
    const view = locate();
    if (view.live !== live) {
      live?.removeAttribute("data-live");
      live = view.live;
      live?.setAttribute("data-live", "");
    }
    const shown = view.fade > 0.004 && built.has(view.from) && built.has(view.to) && view.top < height * 1.1 && view.top + view.size > -height * 0.1;
    const raw = last ? (now - last) / 1000 : 0;
    const dt = painted && !calm ? Math.min(raw, 0.05) : 0;
    last = now;
    if (!shown) {
      if (stale) warm();
      else renderer.clear();
      last = slow = 0;
      /* En reposo se recupera la resolución perdida. */
      if (quality < 1) {
        quality = 1;
        measure();
      }
      return;
    }
    stale = false;

    /* Si el equipo no llega, baja un escalón hasta el próximo reposo. */
    if (painted && raw > 0.03 && raw < 0.2) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 45 && quality === 1) {
      slow = 0;
      quality = 0.8;
      measure();
    }

    const aspect = width / height;
    const zoom = height / view.size;
    camera.setViewOffset(view.size, view.size, -view.left, -view.top, width, height);
    /* Puntero relativo al centro del recuadro, de −1 a 1. */
    const centerX = ((view.left + view.size / 2) / width) * 2 - 1;
    const centerY = 1 - ((view.top + view.size / 2) / height) * 2;
    const reach = (value: number) => Math.max(-1, Math.min(1, value));
    const aimX = pointer.inside ? reach((pointer.x - centerX) * aspect * zoom * 0.6) : 0;
    const aimY = pointer.inside ? reach((centerY - pointer.y) * zoom * 0.6) : 0;
    state.time += dt;
    follow(state.tiltX, aimX, dt, 7);
    follow(state.tiltY, aimY, dt, 7);
    if (pointer.inside) {
      if (state.lens < 0.02) {
        state.lensX.value = pointer.x;
        state.lensY.value = pointer.y;
      }
      follow(state.lensX, pointer.x, dt, 16);
      follow(state.lensY, pointer.y, dt, 16);
    }
    state.lens += ((pointer.inside ? 1 : 0) - state.lens) * (1 - Math.exp(-5 * dt));

    const drift = state.time - REST_TIME;
    const brainShare = view.from === 0 ? 1 - view.mix : view.to === 0 ? view.mix : 0;
    /* Durante la inmersión no salen impulsos nuevos: subirlos cuesta. */
    if (brainShare > 0 && view.dive === 0 && state.delays && drift >= state.upcoming.start) {
      const current = state.upcoming;
      writePulse(arrival.array as Uint8Array, state.slot, state.delays);
      state.starts[state.slot] = Math.max(current.start, drift - 0.77);
      arrival.needsUpdate = true;
      state.slot = 1 - state.slot;
      state.upcoming = nextImpulse({ ...current, start: Math.max(current.start, drift - 0.77) }, state.previous);
      state.previous = current;
      state.delays = null;
      const { x: u, y: v, reach } = state.upcoming;
      ask({ type: "pulse", id: 0, x: u, y: v, reach });
    }

    const x = state.tiltX.value, y = state.tiltY.value;
    group.rotation.set(POSE.pitch + y * 0.15, POSE.yaw + x * 0.22 + Math.sin(drift * 0.28) * 0.048, POSE.roll - x * 0.035);
    const lift = Math.sin(drift * 0.7) * 0.012 - y * 0.018;
    group.position.set(POSE.x + x * 0.022, POSE.y + lift, 0);
    shadow.position.x = POSE.x + x * 0.03;
    shadow.scale.setScalar(1 + lift * 3);
    shadowUniforms.uStrength.value = SHADOW.strength * (1 - lift * 9) * view.fade * (1 - ramp(0, 0.12, view.dive)) * ramp(0.55, 1, view.from === 0 || view.to === 0 ? brainShare : 0);
    shadow.visible = brainShare > 0.5;

    /* Los granos tapados se descartan desde la vista de frente. Diseño tiene
       piezas a varias alturas: si gira mucho, asoman los huecos de detrás. */
    const layered = (view.from === DESIGN ? 1 - view.mix : 0) + (view.to === DESIGN ? view.mix : 0);
    const sway = 1 - 0.72 * Math.min(1, layered);
    tilt.set((y * 0.2 + Math.sin(drift * 0.5) * 0.018) * sway, (x * 0.34 + Math.sin(drift * 0.33) * 0.05) * sway, 0);
    uniforms.uFormView.value.makeRotationFromEuler(tilt).setPosition(0, lift, -CAMERA.z);
    group.updateMatrixWorld();
    camera.updateMatrixWorld();

    if (tap) {
      let best = -1, nearest = Infinity;
      if (brainShare > 0.9) {
        for (let i = 0; i < brain.nodes.length; i += 3) {
          scratch.fromArray(brain.nodes, i).applyMatrix4(group.matrixWorld).project(camera);
          const dx = (scratch.x - tap.x) * aspect * zoom, dy = (scratch.y - tap.y) * zoom;
          const gap = dx * dx + dy * dy;
          if (gap < 0.0049 && scratch.z + 1.6 * gap < nearest) {
            nearest = scratch.z + 1.6 * gap;
            best = i / 3;
          }
        }
        if (best >= 0) ask({ type: "pulse", id: 1, node: best, reach: 0.64 });
      } else {
        uniforms.uBurst.value.set(tap.x, tap.y, 0);
        state.burst = 0;
      }
      tap = null;
    }
    state.burst = Math.min(9, state.burst + dt);
    uniforms.uBurst.value.z = state.burst;
    state.starts.forEach((start, slot) => { uniforms.uAge.value[slot] = Math.min(3, drift - start); });

    uniforms.uTime.value = state.time;
    uniforms.uHeight.value = view.size * ratio;
    uniforms.uZoom.value = zoom;
    uniforms.uLens.value.set(state.lensX.value, state.lensY.value, state.lens, aspect);
    uniforms.uForms.value.set(view.from, view.to);
    uniforms.uMix.value = view.mix;
    uniforms.uFade.value = view.fade;
    uniforms.uDive.value = view.dive;
    /* Mismo círculo que el segundo aro del portal: dentro, el grano es luz. */
    uniforms.uPortal.value.set(width / 2 * ratio, (height - window.innerHeight / 2) * ratio, portalAt(view.dive, 0.035) * Math.hypot(width, height) * 0.52 * ratio);
    const scroll = window.scrollY;
    const light = roomLight(scroll);
    /* La tinta aguanta mejor un fondo medio que la luz: cambia algo más tarde. */
    uniforms.uRoom.value = light === null ? 0 : ramp(0.45, 0.8, light);
    const [first, second] = (light === null ? bands : []).filter(([top, bottom]) => top - scroll < height && bottom - scroll > 0)
      .map(([top, bottom]) => [(height - (bottom - scroll)) * ratio, (height - (top - scroll)) * ratio]);
    night.value.set(first?.[0] ?? -1, first?.[1] ?? -1, second?.[0] ?? -1, second?.[1] ?? -1);

    renderer.render(scene, camera);
    if (!painted) {
      painted = true;
      requestAnimationFrame(onReady);
    }
    if (!calm) wake();
  }

  function wake() {
    if (!frame && !disposed && !document.hidden) frame = requestAnimationFrame(render);
  }

  const events = new AbortController();
  const on = { signal: events.signal, passive: true };
  window.addEventListener("scroll", wake, on);
  window.addEventListener("resize", measure, on);
  document.addEventListener("visibilitychange", () => { last = 0; wake(); }, on);
  if (!calm) {
    window.addEventListener("pointermove", onMove, on);
    window.addEventListener("pointerdown", onDown, on);
    document.documentElement.addEventListener("pointerleave", onLeave, on);
  }
  const offTheme = onThemeChange(() => {
    dark.value = Number(isDark());
    wake();
  });
  canvas.addEventListener("webglcontextlost", onLost, on);
  /* Compilar en paralelo y dibujar cuando el programa esté listo. */
  await renderer.compileAsync(scene, camera);
  const layout = new ResizeObserver(measure);
  layout.observe(document.body);
  measure();

  return () => {
    disposed = true;
    worker.terminate();
    live?.removeAttribute("data-live");
    cancelAnimationFrame(frame);
    events.abort();
    offTheme();
    layout.disconnect();
    geometry.dispose();
    material.dispose();
    shadow.geometry.dispose();
    (shadow.material as ShaderMaterial).dispose();
    place.dispose();
    grains.dispose();
    renderer.dispose();
  };
}
