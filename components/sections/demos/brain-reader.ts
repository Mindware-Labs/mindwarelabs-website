/* Partículas del ejemplo de IA. El texto se muestrea tal como está pintado,
   pasa por los puntos del cerebro del hero y se recompone en la ficha.
   Solo se mueve mientras lee: en reposo queda quieto y desplazar no cuesta. */

type Spot = { x: number; y: number };
type Grain = { from: Spot; to: Spot; node: number; delay: number; bend: number; lit: boolean };
type Flight = { grains: Grain[]; start: number; land: () => void; landed: boolean };
export type Reader = {
  /* `false` si no hay partículas: quien llama muestra el dato directamente. */
  fly: (from: HTMLElement, to: HTMLElement, land: () => void) => boolean;
  clear: () => void;
  destroy: () => void;
};

const FLIGHT = 1900;
/* Parte del vuelo que ocupa cada grano; el resto es su retraso. */
const SPAN = 0.72;
const GRAINS = 420;
/* Lo que tarda en frenar al terminar. */
const REST = 1800;

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

export function createReader({ canvas, brain, paper, onReady }: { canvas: HTMLCanvasElement; brain: HTMLElement; paper: HTMLElement; onReady: () => void }): Reader {
  const context = canvas.getContext("2d");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NODES = window.matchMedia("(pointer: coarse)").matches ? 1800 : 3000;
  let nodes: Float32Array | null = null;
  let heat = new Float32Array(0);
  let screen = new Float32Array(0);
  let flights: Flight[] = [];
  let frame = 0, last = 0, turn = 0, busy = 0, visible = false, gone = false, loading = false;
  let ratio = 1, middle = { x: 0, y: 0, size: 0 }, sheet = { left: 0, top: 0 };

  const bead = (color: string) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 16;
    const pen = sprite.getContext("2d");
    if (pen) {
      pen.fillStyle = color;
      pen.arc(8, 8, 7.5, 0, Math.PI * 2);
      pen.fill();
    }
    return sprite;
  };
  /* Luz sobre el panel; tinta sobre la ficha blanca. */
  const light = bead("#fff"), ink = bead("#522566");

  /* El panel puede estar escalado: todo se mide en píxeles del lienzo. */
  const local = () => {
    const box = canvas.getBoundingClientRect();
    const scale = canvas.offsetWidth / (box.width || 1);
    return (x: number, y: number): Spot => ({ x: (x - box.left) * scale, y: (y - box.top) * scale });
  };

  function measure() {
    ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(canvas.offsetWidth * ratio);
    canvas.height = Math.round(canvas.offsetHeight * ratio);
    const box = brain.getBoundingClientRect();
    const at = local();
    const a = at(box.left, box.top), b = at(box.right, box.bottom);
    middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, size: Math.min(b.x - a.x, (b.y - a.y) * 1.25) };
    const card = paper.getBoundingClientRect();
    const corner = at(card.left, card.top);
    sheet = { left: corner.x, top: corner.y };
    if (nodes && !frame) draw(performance.now());
  }

  async function load() {
    loading = true;
    const response = await fetch("/media/hero/brain-points.bin").catch(() => null);
    if (!response?.ok || gone) return;
    const raw = new Float32Array(await response.arrayBuffer());
    if (gone) return;
    const count = raw.length / 3, step = count / NODES;
    const center = [0, 0, 0];
    raw.forEach((value, i) => { center[i % 3] += value / count; });
    let reach = 0;
    const picked = new Float32Array(NODES * 3);
    for (let i = 0; i < NODES; i++) for (let a = 0; a < 3; a++) {
      const value = raw[Math.floor(i * step) * 3 + a] - center[a];
      picked[i * 3 + a] = value;
      reach = Math.max(reach, Math.abs(value));
    }
    nodes = picked.map((value) => value / reach);
    heat = new Float32Array(NODES);
    screen = new Float32Array(NODES * 2);
    measure();
    if (!calm) onReady();
    wake();
  }

  function draw(now: number) {
    if (!context || !nodes) return;
    const passed = Math.min(50, now - last);
    last = now;
    if (flights.length) busy = now;
    turn += passed * 0.00055 * clamp(1 - (now - busy) / REST);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

    /* Vaivén: el perfil se reconoce siempre. */
    const yaw = Math.sin(turn) * 0.62, cos = Math.cos(yaw), sin = Math.sin(yaw);
    const radius = middle.size / 2;
    const cool = Math.exp(-passed / 420);
    for (let i = 0; i < NODES; i++) {
      const x = nodes[i * 3], y = nodes[i * 3 + 1], z = nodes[i * 3 + 2];
      const depth = x * cos - z * sin;
      const px = middle.x - (z * cos + x * sin) * radius, py = middle.y - y * radius;
      screen[i * 2] = px;
      screen[i * 2 + 1] = py;
      heat[i] *= cool;
      const near = clamp(0.5 + depth * 0.95);
      const size = 1.1 + near * 1.5 + heat[i] * 3;
      context.globalAlpha = Math.min(1, 0.16 + near * 0.7 + heat[i]);
      context.drawImage(light, px - size / 2, py - size / 2, size, size);
    }

    for (const flight of flights) {
      const time = (now - flight.start) / FLIGHT;
      for (const grain of flight.grains) {
        const t = clamp((time - grain.delay * (1 - SPAN)) / SPAN);
        if (t <= 0 || t >= 1) continue;
        const nx = screen[grain.node * 2], ny = screen[grain.node * 2 + 1];
        const inward = t < 0.5;
        const go = ease(clamp(inward ? t / 0.44 : (t - 0.56) / 0.44));
        if (t > 0.44 && !grain.lit) {
          grain.lit = true;
          heat[grain.node] = 1;
        }
        const a = inward ? grain.from : { x: nx, y: ny }, b = inward ? { x: nx, y: ny } : grain.to;
        const swing = Math.sin(go * Math.PI) * grain.bend;
        const x = a.x + (b.x - a.x) * go - (b.y - a.y) * swing, y = a.y + (b.y - a.y) * go + (b.x - a.x) * swing;
        const size = 2 + Math.sin(go * Math.PI) * 1.4;
        context.globalAlpha = Math.min(1, t * 14, (1 - t) * 10);
        context.drawImage(x > sheet.left && y > sheet.top ? ink : light, x - size / 2, y - size / 2, size, size);
      }
      if (time > 0.93 && !flight.landed) {
        flight.landed = true;
        flight.land();
      }
    }
    flights = flights.filter(({ start }) => now - start < FLIGHT);
    context.globalAlpha = 1;
  }

  function wake() {
    if (frame || !visible || !nodes || calm || gone || !flights.length) return;
    last = busy = performance.now();
    const loop = (now: number) => {
      draw(now);
      frame = visible && now - busy < REST ? requestAnimationFrame(loop) : 0;
    };
    frame = requestAnimationFrame(loop);
  }

  /* Puntos de un texto tal como se ve, línea a línea. */
  function sample(element: HTMLElement): Spot[] {
    const at = local();
    const style = getComputedStyle(element);
    const pad = document.createElement("canvas");
    pad.width = canvas.offsetWidth;
    pad.height = canvas.offsetHeight;
    const pen = pad.getContext("2d", { willReadFrequently: true });
    const node = element.firstChild;
    if (!pen || !node?.textContent || !pad.width || !pad.height) return [];
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    let left = pad.width, top = pad.height, right = 0, bottom = 0;
    for (const { 0: word, index } of node.textContent.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const box = range.getBoundingClientRect();
      const a = at(box.left, box.top), b = at(box.right, box.bottom);
      pen.fillText(word, a.x, a.y + (b.y - a.y) * 0.76, b.x - a.x);
      left = Math.min(left, a.x);
      top = Math.min(top, a.y);
      right = Math.max(right, b.x);
      bottom = Math.max(bottom, b.y);
    }
    left = Math.max(0, Math.floor(left));
    top = Math.max(0, Math.floor(top));
    const width = Math.min(pad.width, Math.ceil(right)) - left, height = Math.min(pad.height, Math.ceil(bottom)) - top;
    if (width < 1 || height < 1) return [];
    const { data } = pen.getImageData(left, top, width, height);
    const spots: Spot[] = [];
    for (let y = 0; y < height; y += 2) for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 120) spots.push({ x: left + x, y: top + y });
    }
    return spots;
  }

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !loading) void load();
    wake();
  }, { rootMargin: "20% 0px" });
  seen.observe(canvas);
  const resized = new ResizeObserver(measure);
  resized.observe(canvas);

  return {
    fly(from, to, land) {
      if (calm || !nodes || !visible) return false;
      measure();
      const source = sample(from), target = sample(to);
      if (!source.length || !target.length) return false;
      const pick = (list: Spot[], i: number) => list[Math.floor(((i + Math.random()) / GRAINS) * list.length) % list.length];
      flights.push({
        start: performance.now(), land, landed: false,
        grains: Array.from({ length: GRAINS }, (_, i) => ({
          from: pick(source, i), to: pick(target, i), node: Math.floor(Math.random() * NODES),
          delay: Math.random(), bend: (Math.random() - 0.5) * 0.5, lit: false,
        })),
      });
      wake();
      return true;
    },
    clear() {
      flights = [];
    },
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
    },
  };
}
