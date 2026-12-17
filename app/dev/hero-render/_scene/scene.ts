/* Escena del hero, dirección C «A la medida», en three.js puro.

   Historia (9 s, se reproduce una vez y reposa en el último fotograma):
   0.05–0.42 cae una gota de tinta;
   0.42–2.3  la tinta se extiende y llena la forma de la operación;
   2.15–3.6  una plantilla rectangular baja y no encaja: anillos morados
             marcan dónde sobra y dónde falta;
   3.75–4.35 la plantilla se va;
   4.2–5.35  un trazo morado mide el contorno exacto;
   5.1–6.15  baja la pieza cortada a medida y encaja;
   6.1–7.3   su cara superior se enciende con la interfaz;
   7.4–9.0   quieto: el último fotograma es el póster.

   `renderAt(t)` es determinista: el mismo t da el mismo fotograma, así que la
   escena se hornea a video fotograma a fotograma. */

import * as THREE from "three";
import {
  OUTLINE,
  TARGET_BOUNDS,
  contour,
  decimate,
  mapField,
  polylineLength,
  sampleField,
  sdTarget,
  startNear,
  type Vec2,
} from "./shape";
import { createUiTexture } from "./ui-texture";

export const DURATION = 9;
export const FPS = 30;

export type CameraPose = { dist: number; elev: number; azim: number; tx: number; ty: number; tz: number };
export type Framing = { fov: number; start: CameraPose; end: CameraPose };

const deg = THREE.MathUtils.degToRad;

/* 1:1, para móvil (720) y para la columna de escritorio (1080). Cerca: el
   titular de al lado o de encima es enorme. */
const SQUARE: Framing = {
  fov: 26,
  start: { dist: 10.2, elev: 60, azim: -17, tx: 0, ty: 0, tz: 0.06 },
  end: { dist: 8.7, elev: 54, azim: -7, tx: 0, ty: 0, tz: 0.06 },
};

export const FRAMINGS = {
  /* 16:10, el objeto centrado con aire blanco alrededor. */
  wide: {
    fov: 26,
    start: { dist: 8.6, elev: 57, azim: -17, tx: 0, ty: 0, tz: 0.1 },
    end: { dist: 7.3, elev: 50, azim: -7, tx: 0, ty: 0, tz: 0.1 },
  },
  /* 2:1 de escenario: el objeto a la derecha y blanco a la izquierda para el
     texto. */
  stage: {
    fov: 26,
    start: { dist: 9.65, elev: 57, azim: -17, tx: -2.15, ty: 0, tz: 0.1 },
    end: { dist: 8.25, elev: 50, azim: -7, tx: -2.15, ty: 0, tz: 0.1 },
  },
  square: SQUARE,
  squareHd: SQUARE,
} satisfies Record<string, Framing>;

/* Tiempos de la historia, en segundos. */
const T = {
  drop: [0.05, 0.42] as const,
  ink: [0.42, 2.3] as const,
  tplIn: [2.15, 3.0] as const,
  rings: [2.95, 3.1, 3.2] as const,
  ringDur: 0.46,
  tplOut: [3.75, 4.35] as const,
  trace: [4.2, 5.35] as const,
  pieceIn: [5.1, 6.15] as const,
  traceFade: [5.85, 6.25] as const,
  ui: 6.1,
  camEnd: 7.4,
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInCubic = (x: number) => x * x * x;
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const INK = 0x1e1b22;
const PLUM = 0x7a3a8e;
const INK_SRGB = new THREE.Vector3(30 / 255, 27 / 255, 34 / 255);

/* Altura de la tinta: el menisco termina en 0.03. */
const INK_TOP = 0.03;

function shapeFromLoop(loop: Vec2[]) {
  const s = new THREE.Shape();
  loop.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

/* Extruye un bucle 2D hacia arriba (y del mundo), con el canto biselado. */
function extrudeUp(loop: Vec2[], depth: number, bevel: number, segments: number) {
  const g = new THREE.ExtrudeGeometry(shapeFromLoop(loop), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: segments,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/* Cinta plana sobre un plano horizontal, para trazos y anillos. `taper`
   afina los extremos como un trazo de rotulador. */
function ribbon(points: Vec2[], width: number, y: number, taper = 0) {
  const n = points.length;
  const pos = new Float32Array(n * 2 * 3);
  for (let i = 0; i < n; i++) {
    const [px, py] = points[i];
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(n - 1, i + 1)];
    let tx = bx - ax;
    let ty = by - ay;
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const u = i / (n - 1);
    const w = taper > 0 ? width * Math.min(1, Math.min(u, 1 - u) / taper) ** 0.6 : width;
    const nx = -ty * (w / 2);
    const ny = tx * (w / 2);
    pos.set([px + nx, y, -(py + ny), px - nx, y, -(py - ny)], i * 6);
  }
  const index: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  return g;
}

/* Entorno de estudio propio: suelo blanco que rebota luz, paredes gris medio,
   una ventana cenital y una tira de luz detrás. La tira es la que se refleja
   en la tinta y la recorre mientras la cámara se acerca. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const grey = (v: number, side: THREE.Side = THREE.FrontSide) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side });
  env.add(new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), grey(0.36, THREE.BackSide)));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), grey(1.05));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -6.9;
  env.add(floor);
  const panel = (w: number, h: number, v: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), grey(v, THREE.DoubleSide));
  const top = panel(8, 6, 4.5);
  top.rotation.x = Math.PI / 2;
  top.position.set(-2, 6.85, 3);
  env.add(top);
  const strip = panel(16, 0.45, 2.2);
  strip.rotation.x = Math.PI / 2;
  strip.position.set(0.6, 6.85, -5.4);
  env.add(strip);
  const left = panel(3, 9, 2.6);
  left.rotation.y = Math.PI / 2;
  left.position.set(-11.8, 1.5, 1);
  env.add(left);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.01).texture;
  pmrem.dispose();
  return tex;
}

const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
  void main() {
    vec4 s = texture2D(tex, vUv) * 0.1964825501511404;
    s += texture2D(tex, vUv + dir * 1.411764705882353) * 0.2969069646728344;
    s += texture2D(tex, vUv - dir * 1.411764705882353) * 0.2969069646728344;
    s += texture2D(tex, vUv + dir * 3.2941176470588234) * 0.09447039785044732;
    s += texture2D(tex, vUv - dir * 3.2941176470588234) * 0.09447039785044732;
    s += texture2D(tex, vUv + dir * 5.176470588235294) * 0.010381362401148057;
    s += texture2D(tex, vUv - dir * 5.176470588235294) * 0.010381362401148057;
    gl_FragColor = s;
  }`;
const QUAD_VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/* Sombras de contacto horneadas desde abajo (la técnica de ContactShadows de
   drei, sin React): altura → oscuridad, luego desenfoque. Dos capas: una
   ceñida al canto y otra amplia, desplazada como bajo una luz cenital algo a
   la izquierda y al fondo. */
function createContactShadows(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  casters: THREE.Object3D,
  hooks: { before: () => void; after: () => void },
) {
  const W = 6.4;
  const D = 5.2;
  const RES = 1024;
  const opts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const make = () => new THREE.WebGLRenderTarget(RES, Math.round((RES * D) / W), opts);
  const tight = [make(), make()];
  const soft = [make(), make()];

  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, D / 2, -D / 2, 0, 10);
  cam.position.set(0, -0.01, 0);
  cam.up.set(0, 0, 1);
  cam.lookAt(0, 1, 0);
  cam.layers.set(1);
  cam.updateMatrixWorld();
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  const depthMat = new THREE.ShaderMaterial({
    uniforms: { far: { value: 1 } },
    vertexShader: /* glsl */ `varying float vH; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vH = wp.y; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `uniform float far; varying float vH; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(1.0 - vH / far, 0.0, 1.0)); }`,
    side: THREE.DoubleSide,
    blending: THREE.NoBlending,
  });

  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: QUAD_VERT,
    fragmentShader: BLUR_FRAG,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
  const quadScene = new THREE.Scene();
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat));
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const shear = new THREE.Matrix4();

  const pass = (targets: THREE.WebGLRenderTarget[], far: number, blurPx: number, iterations: number, sx: number, sz: number) => {
    shear.set(1, sx, 0, 0, 0, 1, 0, 0, 0, sz, 1, 0, 0, 0, 0, 1);
    casters.matrixAutoUpdate = false;
    casters.matrix.copy(shear);
    casters.updateMatrixWorld(true);
    depthMat.uniforms.far.value = far;
    scene.overrideMaterial = depthMat;
    renderer.setRenderTarget(targets[0]);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, cam);
    scene.overrideMaterial = null;
    casters.matrix.identity();
    casters.updateMatrixWorld(true);
    casters.matrixAutoUpdate = true;

    const tw = 1 / targets[0].width;
    const th = 1 / targets[0].height;
    for (let i = 0; i < iterations; i++) {
      const k = blurPx * (1 + i * 0.5);
      blurMat.uniforms.tex.value = targets[0].texture;
      blurMat.uniforms.dir.value.set(k * tw, 0);
      renderer.setRenderTarget(targets[1]);
      renderer.render(quadScene, quadCam);
      blurMat.uniforms.tex.value = targets[1].texture;
      blurMat.uniforms.dir.value.set(0, k * th);
      renderer.setRenderTarget(targets[0]);
      renderer.render(quadScene, quadCam);
    }
  };

  const floorMat = new THREE.ShaderMaterial({
    uniforms: {
      tight: { value: tight[0].texture },
      soft: { value: soft[0].texture },
      vp: { value: vp },
      color: { value: INK_SRGB },
      tightAmt: { value: 0.5 },
      softAmt: { value: 0.2 },
    },
    vertexShader: /* glsl */ `varying vec4 vW; void main() { vW = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * vW; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tight; uniform sampler2D soft; uniform mat4 vp; uniform vec3 color;
      uniform float tightAmt; uniform float softAmt; varying vec4 vW;
      void main() {
        vec4 c = vp * vW; vec2 uv = c.xy / c.w * 0.5 + 0.5;
        float a = texture2D(tight, uv).a * tightAmt;
        float b = texture2D(soft, uv).a * softAmt;
        float alpha = 1.0 - (1.0 - a) * (1.0 - b);
        if (alpha < 0.008) discard;
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor = vec4(color, clamp(alpha + n / 255.0, 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.0005;
  floor.renderOrder = -1;

  const update = () => {
    hooks.before();
    pass(tight, 0.22, 1.4, 2, 0, 0);
    pass(soft, 1.1, 2.6, 3, 0.1, 0.16);
    hooks.after();
    renderer.setRenderTarget(null);
  };

  return { floor, update };
}

export function createHeroScene(
  canvas: HTMLCanvasElement,
  { width, height, framing }: { width: number; height: number; framing: Framing },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = 1;

  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(-3, 7, 4);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(framing.fov, width / height, 0.1, 60);

  const casters = new THREE.Group();
  scene.add(casters);
  const castInShadow = (o: THREE.Object3D) => o.layers.enable(1);

  /* Campo base de la forma: se calcula una vez. */
  const PAD = 0.2;
  const base = sampleField(
    sdTarget,
    TARGET_BOUNDS.minX - PAD,
    TARGET_BOUNDS.minY - PAD,
    TARGET_BOUNDS.maxX + PAD,
    TARGET_BOUNDS.maxY + PAD,
    0.01,
  );
  const loopAt = (offset: number, minDist = 0.007) => decimate(contour(mapField(base, (v) => v - offset))[0], minDist);

  /* Tinta: laca negra con barniz. */
  const inkMat = new THREE.MeshPhysicalMaterial({
    color: INK,
    roughness: 0.22,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });
  /* Ondas que salen del punto de impacto y se calman en ~2 s: solo tocan la
     normal de la cara superior, así que se ven en los reflejos. */
  const ripple = { age: { value: -1 }, center: { value: new THREE.Vector2() } };
  inkMat.onBeforeCompile = (shader) => {
    shader.uniforms.rippleAge = ripple.age;
    shader.uniforms.rippleCenter = ripple.center;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vInkWorld;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvInkWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    const perturb = /* glsl */ `
      if (rippleAge >= 0.0) {
        vec2 d = vInkWorld.xz - rippleCenter;
        float r = max(length(d), 1e-4);
        float env = exp(-rippleAge * 1.5) * exp(-r * 0.5) * smoothstep(0.0, 0.25, rippleAge);
        float slope = 0.16 * env * cos(20.0 * r - 15.0 * rippleAge);
        vec3 nW = normalize(vec3(-slope * d.x / r, 1.0, -slope * d.y / r));
        vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        vec3 nV = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        float top = smoothstep(0.96, 0.995, dot(PERTURB_TARGET, upV));
        PERTURB_TARGET = normalize(mix(PERTURB_TARGET, nV, top));
      }`;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float rippleAge;\nuniform vec2 rippleCenter;\nvarying vec3 vInkWorld;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + perturb.replaceAll("PERTURB_TARGET", "normal"))
      .replace("#include <clearcoat_normal_fragment_maps>", "#include <clearcoat_normal_fragment_maps>\n" + perturb.replaceAll("PERTURB_TARGET", "clearcoatNormal"));
  };
  const ink = new THREE.Mesh(new THREE.BufferGeometry(), inkMat);
  castInShadow(ink);
  casters.add(ink);

  /* La gota: cae estirada y desaparece al tocar el suelo. */
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 16), inkMat);
  castInShadow(drop);
  casters.add(drop);

  const P0: Vec2 = [-0.42, 0.22];
  ripple.center.value.set(P0[0], -P0[1]);
  const R0 = 0.09;
  const R_MAX = 2.2;
  const finalInkGeo = extrudeUp(decimate(OUTLINE, 0.004), 0.006, 0.012, 5);
  let inkState = -1;

  const updateInk = (t: number) => {
    const d = seg(t, T.drop[0], T.drop[1]);
    drop.visible = d > 0 && d < 1;
    if (drop.visible) {
      drop.position.set(P0[0], 0.07 + 3.4 * (1 - d * d), -P0[1]);
      drop.scale.set(1 - 0.18 * d, 1 + 0.7 * d, 1 - 0.18 * d);
    }

    ripple.age.value = t >= T.ink[0] ? t - T.ink[0] : -1;
    const s = seg(t, T.ink[0], T.ink[1]);
    if (s <= 0) {
      ink.visible = false;
      return;
    }
    ink.visible = true;
    if (s >= 1) {
      if (inkState !== 1) {
        if (inkState === 0) ink.geometry.dispose();
        ink.geometry = finalInkGeo;
        inkState = 1;
      }
      return;
    }
    const e = 1 - Math.pow(1 - s, 2.4);
    const R = R0 + (R_MAX - R0) * e;
    const wob = 0.09 * Math.pow(1 - s, 1.5);
    const k = 0.14;
    const field = mapField(base, (target, x, y) => {
      const dx = x - P0[0];
      const dy = y - P0[1];
      const th = Math.atan2(dy, dx);
      const r = R * (1 + wob * (0.55 * Math.sin(3 * th + 1.3 + s * 2.2) + 0.45 * Math.sin(5 * th - 0.7 - s * 3.1)));
      const disc = Math.hypot(dx, dy) - r;
      const h = Math.max(k - Math.abs(target - disc), 0) / k;
      return Math.max(target, disc) + h * h * k * 0.25;
    });
    const loops = contour(field);
    if (!loops.length) {
      ink.visible = false;
      return;
    }
    const loop = decimate(loops[0], 0.007);
    const bevel = Math.min(0.012, R * 0.12);
    if (inkState === 0) ink.geometry.dispose();
    ink.geometry = extrudeUp(loop, 0.006, bevel, 5);
    inkState = 0;
  };

  /* Plantilla genérica: rectángulo de acrílico esmerilado. */
  const tplShape = new THREE.Shape();
  {
    const [x0, y0, x1, y1, r] = [-1.3, -0.8, 1.25, 0.96, 0.035];
    tplShape.moveTo(x0 + r, y0);
    tplShape.lineTo(x1 - r, y0);
    tplShape.quadraticCurveTo(x1, y0, x1, y0 + r);
    tplShape.lineTo(x1, y1 - r);
    tplShape.quadraticCurveTo(x1, y1, x1 - r, y1);
    tplShape.lineTo(x0 + r, y1);
    tplShape.quadraticCurveTo(x0, y1, x0, y1 - r);
    tplShape.lineTo(x0, y0 + r);
    tplShape.quadraticCurveTo(x0, y0, x0 + r, y0);
  }
  const tplGeo = new THREE.ExtrudeGeometry(tplShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelOffset: -0.006,
    bevelSegments: 2,
    curveSegments: 4,
  });
  tplGeo.rotateX(-Math.PI / 2);
  tplGeo.translate(0, 0.006, 0);
  const TPL_TRANSMISSION = 0.6;
  const tplMat = new THREE.MeshPhysicalMaterial({
    color: 0xe9e7ed,
    roughness: 0.4,
    metalness: 0,
    transmission: TPL_TRANSMISSION,
    thickness: 0.05,
    ior: 1.45,
    transparent: true,
    opacity: 1,
  });
  const template = new THREE.Mesh(tplGeo, tplMat);
  castInShadow(template);
  casters.add(template);
  const TPL_REST = INK_TOP + 0.004;
  const TPL_TOP = TPL_REST + 0.036;

  /* Anillos del revisor: un trazo a mano alzada que se pasa un poco de la
     vuelta, como un círculo hecho con rotulador. */
  const ringMat = new THREE.MeshBasicMaterial({ color: PLUM, toneMapped: false, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const RINGS: { c: Vec2; r: number; start: number }[] = [
    { c: [-1.06, -0.94], r: 0.25, start: 2.3 },
    { c: [1.42, 0.43], r: 0.23, start: 1.2 },
    { c: [1.06, -0.58], r: 0.2, start: 0.5 },
  ];
  const rings = RINGS.map(({ c, r, start }) => {
    const pts: Vec2[] = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const th = start + u * 1.08 * Math.PI * 2;
      const rr = r * (1 + 0.08 * u);
      pts.push([c[0] + Math.cos(th) * rr, c[1] + Math.sin(th) * rr * 0.86]);
    }
    const m = new THREE.Mesh(ribbon(pts, 0.018, TPL_TOP + 0.002, 0.08), ringMat);
    m.renderOrder = 2;
    scene.add(m);
    return m;
  });

  /* Trazo de medida: el contorno exacto, un poco por fuera de la tinta. */
  const traceLoop = startNear(loopAt(0.045, 0.01), [-1.6, 1.2]);
  const tracePts = [...traceLoop, traceLoop[0]];
  const traceLen = polylineLength(tracePts);
  const traceCum = [0];
  for (let i = 1; i < tracePts.length; i++) {
    traceCum.push(traceCum[i - 1] + Math.hypot(tracePts[i][0] - tracePts[i - 1][0], tracePts[i][1] - tracePts[i - 1][1]));
  }
  const traceMat = new THREE.MeshBasicMaterial({ color: PLUM, toneMapped: false, transparent: true, depthWrite: false });
  const trace = new THREE.Mesh(ribbon(tracePts, 0.014, 0.002), traceMat);
  trace.renderOrder = 1;
  scene.add(trace);
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.032, 32), traceMat);
  head.rotation.x = -Math.PI / 2;
  head.position.y = 0.003;
  scene.add(head);

  /* Pieza a medida: el mismo contorno un poco hacia dentro, para que asome
     un filo de tinta. Cara superior = la interfaz. */
  const pieceLoop = loopAt(-0.03);
  const pieceGeo = extrudeUp(pieceLoop, 0.07, 0.014, 4);
  const ui = createUiTexture(pieceLoop);
  const uiTex = new THREE.CanvasTexture(ui.canvas);
  uiTex.colorSpace = THREE.SRGBColorSpace;
  uiTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const bw = TARGET_BOUNDS.maxX - TARGET_BOUNDS.minX;
  const bh = TARGET_BOUNDS.maxY - TARGET_BOUNDS.minY;
  uiTex.repeat.set(1 / bw, 1 / bh);
  uiTex.offset.set(-TARGET_BOUNDS.minX / bw, -TARGET_BOUNDS.minY / bh);
  const capMat = new THREE.MeshBasicMaterial({ map: uiTex, toneMapped: false });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0 });
  const piece = new THREE.Mesh(pieceGeo, [capMat, sideMat]);
  castInShadow(piece);
  casters.add(piece);
  /* Brillo de vidrio sobre la pantalla: solo suma reflejos. */
  const glare = new THREE.Mesh(
    new THREE.ShapeGeometry(shapeFromLoop(loopAt(-0.044))).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.2,
      metalness: 0,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      envMapIntensity: 0.12,
    }),
  );
  glare.position.y = 0.0985;
  piece.add(glare);
  const PIECE_REST = INK_TOP;

  /* La pasada de sombras no necesita la transmisión del acrílico. */
  const shadows = createContactShadows(renderer, scene, casters, {
    before: () => (tplMat.transmission = 0),
    after: () => (tplMat.transmission = TPL_TRANSMISSION),
  });
  scene.add(shadows.floor);

  const pose = (p: CameraPose) => {
    const e = deg(p.elev);
    const a = deg(p.azim);
    camera.position.set(
      p.tx + p.dist * Math.cos(e) * Math.sin(a),
      p.ty + p.dist * Math.sin(e),
      p.tz + p.dist * Math.cos(e) * Math.cos(a),
    );
    camera.lookAt(p.tx, p.ty, p.tz);
  };

  let uiDrawnAt = -1;

  const renderAt = (t: number) => {
    /* Cámara: un solo empuje lento hasta el reposo. */
    const c = easeInOutCubic(seg(t, 0, T.camEnd));
    const s = framing.start;
    const e = framing.end;
    pose({
      dist: lerp(s.dist, e.dist, c),
      elev: lerp(s.elev, e.elev, c),
      azim: lerp(s.azim, e.azim, c),
      tx: lerp(s.tx, e.tx, c),
      ty: lerp(s.ty, e.ty, c),
      tz: lerp(s.tz, e.tz, c),
    });

    updateInk(t);

    /* Plantilla: baja, se queda, se va. */
    const tin = easeOutQuint(seg(t, T.tplIn[0], T.tplIn[1]));
    const tout = easeInCubic(seg(t, T.tplOut[0], T.tplOut[1]));
    template.visible = t >= T.tplIn[0] && t < T.tplOut[1];
    template.position.set(0.04 + 0.9 * tout, lerp(3.6, TPL_REST, tin) + 3.2 * tout, 0);
    template.rotation.y = deg(lerp(7, 0, tin) - 5 * tout);
    tplMat.opacity = 1 - clamp01((seg(t, T.tplOut[0], T.tplOut[1]) - 0.35) / 0.65);

    /* Anillos: se dibujan escalonados y se apagan cuando se va la plantilla. */
    const ringFade = 1 - seg(t, T.tplOut[0], T.tplOut[0] + 0.25);
    ringMat.opacity = ringFade;
    rings.forEach((m, i) => {
      const p = easeInOutCubic(seg(t, T.rings[i], T.rings[i] + T.ringDur));
      const segs = (m.geometry.index!.count / 6) | 0;
      m.visible = p > 0 && ringFade > 0;
      m.geometry.setDrawRange(0, Math.round(p * segs) * 6);
    });

    /* Trazo de medida con su nodo en la punta. */
    const tp = easeInOutCubic(seg(t, T.trace[0], T.trace[1]));
    const traceFade = 1 - seg(t, T.traceFade[0], T.traceFade[1]);
    traceMat.opacity = traceFade;
    trace.visible = tp > 0 && traceFade > 0;
    const target = tp * traceLen;
    let k = 0;
    while (k < traceCum.length - 1 && traceCum[k + 1] < target) k++;
    trace.geometry.setDrawRange(0, k * 6);
    const a = tracePts[k];
    const b = tracePts[Math.min(k + 1, tracePts.length - 1)];
    const segLen = traceCum[Math.min(k + 1, traceCum.length - 1)] - traceCum[k] || 1;
    const f = clamp01((target - traceCum[k]) / segLen);
    head.position.x = lerp(a[0], b[0], f);
    head.position.z = -lerp(a[1], b[1], f);
    head.visible = tp > 0 && tp < 1 && traceFade > 0;

    /* Pieza a medida: baja y encaja. */
    const pin = easeOutQuint(seg(t, T.pieceIn[0], T.pieceIn[1]));
    piece.visible = t >= T.pieceIn[0];
    piece.position.y = lerp(3.8, PIECE_REST, pin);
    piece.rotation.y = deg(lerp(-6, 0, easeOutCubic(seg(t, T.pieceIn[0], T.pieceIn[1]))));

    const uq = Math.min(Math.max(0, t - T.ui), 1.3);
    if (uq !== uiDrawnAt) {
      ui.draw(uq);
      uiTex.needsUpdate = true;
      uiDrawnAt = uq;
    }

    shadows.update();
    renderer.setRenderTarget(null);
    renderer.setClearColor(0xffffff, 1);
    renderer.render(scene, camera);
  };

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  return { renderAt, dispose: () => renderer.dispose(), renderer };
}
