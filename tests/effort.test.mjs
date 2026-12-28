import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import "./resolve.mjs";
import { beats, blocking, median, middle, quantile, rateOf } from "../scripts/perf/stats.mjs";
import { fakeFrames, fakeGl } from "./fake-gl.mjs";

const { BrainScene } = await import("../src/components/brain/scene/brain-scene.ts");
const { REST_TIME } = await import("../src/components/brain/scene/config.ts");
const { Rhythm } = await import("../src/components/brain/scene/rhythm.ts");
const { decodeSurface } = await import("../src/components/brain/scene/surface.ts");
const { calm } = await import("../src/scripts/calm.ts");
const { Landscape } = await import("../src/components/faq/landscape.ts");
const { scenes } = await import("../src/components/faq/relief/figures/scenes.ts");
const { Workshop } = await import("../src/components/faq/relief/figures/solids.ts");
const { mapOf, sample } = await import("../src/components/faq/relief/canvas.ts");
const { Thrift } = await import("../src/components/faq/relief/thrift.ts");
const { Studio } = await import("../src/components/faq/relief/studio.ts");
const { supplyAround } = await import("../src/components/projects/wall/turn.ts");
const { rehearse } = await import("../src/scripts/rehearsal/rehearse.ts");

// Cuánto trabaja la página y cuándo, sin navegador.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const file = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");

class FakeWorker {
  static all = [];
  sent = [];
  gone = false;
  constructor() { FakeWorker.all.push(this); }
  postMessage(message) { this.sent.push(message); }
  terminate() { this.gone = true; }
}

test("la mediana de una lista par es la media de los dos centrales", () => {
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([]), 0);
  assert.equal(quantile([0, 10], 0.95), 9.5);
  const { fps, spread } = middle([{ fps: 50 }, { fps: 60 }]);
  assert.deepEqual([fps, spread.fps], [55, [50, 60]]);
  assert.equal(blocking([{ ms: 40 }, { ms: 50 }, { ms: 80 }]), 30);
});

test("los fotogramas perdidos se cuentan al ritmo de cada pantalla", () => {
  for (const hertz of [60, 90, 120, 144]) {
    const gaps = Array.from({ length: 200 }, () => 1000 / hertz);
    assert.equal(rateOf(gaps), hertz);
    assert.equal(beats(gaps).dropped, 0);
    gaps[50] = 3000 / hertz;
    assert.equal(beats(gaps).dropped, 2, `${hertz} Hz`);
  }
});

test("solo las pantallas rápidas se saltan fotogramas, y nunca bajan de 60", () => {
  for (const [hertz, expected] of [[59.94, 59.94], [75, 75], [90, 90], [120, 60], [144, 72], [165, 82.5], [240, 60]]) {
    const rhythm = new Rhythm();
    const count = (busy) => {
      let drawn = 0;
      for (let i = 0; i < 600; i++) drawn += rhythm.due(1 / hertz, busy) ? 1 : 0;
      return drawn / 600 * hertz;
    };
    count(false);
    assert.ok(Math.abs(count(false) - expected) < 1, `${hertz} Hz`);
    assert.ok(count(true) > hertz - 0.5, "al tocarla, todos");
  }
  const rhythm = new Rhythm();
  for (let i = 0; i < 5; i++) rhythm.due(0.4, false);
  assert.ok(rhythm.due(1 / 60, false), "un parón no cambia el ritmo");
});

test("a 144 Hz el cerebro dibuja la mitad y su reloj no se retrasa", (context) => {
  const before = globalThis.Worker;
  globalThis.Worker = FakeWorker;
  context.after(() => { globalThis.Worker = before; });
  const frames = fakeFrames();
  const { canvas, calls, count } = fakeGl();
  const bytes = readFileSync(file("src/assets/hero/brain-surface.bin"));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
  const surface = decodeSurface(buffer);
  const pointer = { x: 0, y: 0, inside: false, taps: 0, tapX: 0, tapY: 0 };
  const scene = new BrainScene({ canvas, loaded: { buffer, surface }, pointer, entrance: () => "still", onReady() {}, onFailure() {} });
  const worker = FakeWorker.all.at(-1);
  scene.resize(100, 1);
  worker.onmessage({ data: { kind: "spontaneous", delay: new Uint8Array(surface.count) } });
  scene.setRunning(true);
  const pass = (seconds) => {
    const drawn = count("drawArrays");
    for (let i = 0; i < seconds * 144; i++) frames.next(1000 / 144);
    return (count("drawArrays") - drawn) / 3 / seconds;
  };
  pass(1);
  assert.ok(Math.abs(pass(2) - 72) <= 1);
  const clock = () => calls.findLast(([name, at]) => name === "uniform1f" && at?.of === "uTime")[2] - REST_TIME;
  assert.ok(Math.abs(clock() - 3) < 0.03, "tres segundos son tres segundos");
  const fixed = calls.filter(([name, at]) => name === "uniformMatrix4fv" && at?.of === "projectionMatrix").length;
  assert.equal(fixed, 3, "lo que no cambia se envía una vez por programa");
  pointer.inside = true;
  assert.ok(pass(1) >= 143, "con el puntero encima, todos");
  Object.assign(pointer, { inside: false });
  pass(3);
  assert.ok(pass(1) <= 73, "al calmarse, otra vez la mitad");
  pointer.taps++;
  frames.next(1000 / 144);
  frames.next(1000 / 144);
  worker.onmessage({ data: { kind: "tap", delay: new Uint8Array(surface.count) } });
  assert.ok(pass(1) >= 142, "mientras corre el impulso de una pulsación, todos");
  scene.dispose();
});

const view = { width: 884, height: 522, center: 440, half: 332, density: 1 };
const castOf = ({ key, gap, solids }) => {
  const make = new Workshop(gap);
  scenes[key].build(make);
  return make.cast(solids);
};

test("los cuerpos de cada respuesta los hace un worker y primero va la que se pide", (context) => {
  const before = globalThis.Worker;
  globalThis.Worker = FakeWorker;
  context.after(() => { globalThis.Worker = before; });
  const studio = new Studio();
  studio.fit(view, 300);
  studio.prepare("projects");
  const worker = FakeWorker.all.at(-1);
  assert.ok(studio.work(0), "mientras llega, la escena no está completa");
  assert.equal(studio.sceneOf("projects").make.done.clouds.filter(Boolean).length, 0, "la página no construye nada");
  /* Se pulsan tres seguidas mientras el worker trabaja. */
  for (const key of ["existing", "cost", "errors"]) studio.prepare(key);
  assert.deepEqual(worker.sent.map(({ key }) => key), ["projects"]);
  worker.onmessage({ data: castOf(worker.sent[0]) });
  assert.deepEqual(worker.sent.map(({ key }) => key), ["projects", "errors"], "las intermedias no se construyen");
  worker.onmessage({ data: castOf(worker.sent[1]) });
  assert.equal(studio.work(0), false);
  assert.ok(worker.gone, "sin encargos no queda ningún hilo");

  /* En los ratos libres, las demás. Otra medida pide otras nubes, no otras superficies. */
  studio.ahead(0);
  const inFlight = FakeWorker.all.at(-1);
  studio.pauseAhead();
  inFlight.onmessage({ data: castOf(inFlight.sent.at(-1)) });
  assert.ok(inFlight.gone, "fuera de pantalla no se encarga la figura siguiente");
  studio.ahead(0);
  for (;;) {
    const last = FakeWorker.all.at(-1);
    if (last.gone) break;
    last.onmessage({ data: castOf(last.sent.at(-1)) });
  }
  const solid = studio.sceneOf("errors").make.done.solids[0];
  const total = FakeWorker.all.flatMap(({ sent }) => sent).filter(({ gap }) => gap === studio.gap);
  assert.deepEqual(new Set(total.map(({ key }) => key)), new Set(Object.keys(scenes)));
  assert.equal(total.length, 6, "cada una, una sola vez");
  studio.fit({ ...view, height: 300 }, 200);
  studio.prepare("errors");
  const again = FakeWorker.all.at(-1).sent.at(-1);
  assert.deepEqual([again.key, again.solids], ["errors", false]);
  assert.equal(studio.sceneOf("errors").make.done.solids[0], solid);
  studio.dispose();
  assert.ok(FakeWorker.all.every(({ gone }) => gone));
});

test("si el worker falla, la página construye los cuerpos por partes", (context) => {
  const before = globalThis.Worker;
  globalThis.Worker = FakeWorker;
  context.after(() => { globalThis.Worker = before; });
  const studio = new Studio();
  studio.fit(view, 300);
  studio.prepare("cost");
  FakeWorker.all.at(-1).onerror();
  let turns = 0;
  while (studio.work(0)) turns++;
  assert.ok(turns > 3);
  assert.ok(studio.sceneOf("cost").make.whole);
});

test("lo que hace el worker es idéntico a lo que haría la página", () => {
  for (const key of ["errors", "support"]) {
    const make = new Workshop(1.1);
    scenes[key].build(make);
    while (make.work(1000));
    const { clouds, solids } = castOf({ key, gap: 1.1, solids: true });
    assert.deepEqual(clouds, make.done.clouds);
    assert.deepEqual(solids, make.done.solids);
  }
});

test("dos escenas que se acercan a la vez se crean por turnos", async (context) => {
  const frames = fakeFrames();
  let now = 0;
  context.mock.method(performance, "now", () => now);
  context.mock.method(performance, "getEntriesByType", () => [{}]);
  const done = [];
  void calm().then(() => done.push("primera"));
  void calm().then(() => done.push("segunda"));
  const pass = async (count) => { for (let i = 0; i < count; i++) { now += 16; frames.next(16); await new Promise(setImmediate); } };
  await new Promise(setImmediate);
  await pass(7);
  assert.deepEqual(done, ["primera"]);
  await pass(3);
  assert.deepEqual(done, ["primera"], "la segunda espera a que la primera vaya a su ritmo");
  await pass(5);
  assert.deepEqual(done, ["primera", "segunda"]);
});

test("al abrir varias respuestas, el lienzo copia una en cada fotograma", (context) => {
  const frames = fakeFrames();
  const before = [globalThis.window, globalThis.IntersectionObserver];
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
  context.after(() => { [globalThis.window, globalThis.IntersectionObserver] = before; });
  const items = ["projects", "existing", "cost", "time"].map((key) => ({ dataset: { item: key, open: "" }, querySelector: () => ({}) }));
  const landscape = new Landscape({ dataset: {}, querySelectorAll: () => items, querySelector: () => ({}) });
  const shown = [];
  const held = new Set();
  landscape.relief = { show: ({ key }) => { shown.push(key); held.add(key); }, holds: ({ key }) => held.has(key), dispose() {} };
  landscape.show(items[3]);
  assert.deepEqual(shown, ["projects"]);
  frames.next();
  frames.next();
  assert.deepEqual(shown, ["projects", "existing", "cost"]);
  frames.next();
  assert.equal(shown.at(-1), "time", "y termina en la que se ha pedido");
  frames.next();
  assert.equal(shown.length, 4);
  held.clear();
  landscape.show(items[3]);
  landscape.dispose();
  frames.next();
  assert.equal(shown.length, 5, "al salir no queda nada pendiente");
});

test("en una columna, la figura se forma una sola vez y no asoma antes", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  fakeFrames();
  const before = [globalThis.window, globalThis.IntersectionObserver];
  globalThis.window = { matchMedia: () => ({ matches: false }), setTimeout: (...args) => setTimeout(...args) };
  globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
  context.after(() => { [globalThis.window, globalThis.IntersectionObserver] = before; });
  const [first, second] = ["projects", "existing"].map((key) => ({ dataset: { item: key }, querySelector: () => ({}) }));
  const landscape = new Landscape({ dataset: {}, querySelectorAll: () => [first, second], querySelector: () => ({}) });
  const shown = [];
  const held = new Set();
  landscape.relief = { show: ({ key }, enters) => { shown.push([key, enters]); held.add(key); }, holds: ({ key }) => held.has(key), bow() {}, fit() {}, dispose() {} };
  const open = (item) => { item.dataset.open = ""; landscape.call(item, 480); };
  open(first);
  context.mock.timers.tick(480);
  open(second);
  // A los 400 ms termina el cierre más lento y se miden los huecos.
  context.mock.timers.tick(400);
  landscape.fit();
  assert.deepEqual(shown, [["projects", true]], "la que espera su señal aún no se dibuja");
  context.mock.timers.tick(80);
  assert.deepEqual(shown, [["projects", true], ["existing", true]]);
  // Cerrar y volver a abrir conserva lo dibujado.
  delete first.dataset.open;
  open(first);
  context.mock.timers.tick(1000);
  assert.equal(shown.length, 2);
  // Una respuesta que se cierra antes de su señal no mueve el lienzo.
  held.delete("projects");
  open(first);
  delete first.dataset.open;
  context.mock.timers.tick(1000);
  assert.equal(shown.length, 2);
  // Al girar el teléfono, las figuras se rehacen sin repetir su entrada.
  held.clear();
  first.dataset.open = "";
  landscape.item = first;
  held.add("existing");
  landscape.show(first, false);
  assert.deepEqual(shown.at(-1), ["projects", false]);
  landscape.dispose();
});

test("el lienzo no se ve en otro hueco hasta que se dibuja en él, tampoco si la anterior se cerró", async (context) => {
  const element = () => ({
    style: { cssText: "" }, dataset: {}, width: 0, height: 0, getContext: () => null,
    remove() { this.home?.delete(this); this.home = null; },
    replaceWith(other) { const { home } = this; this.remove(); home.add(other); other.home = home; },
  });
  const before = globalThis.document;
  globalThis.document = { createElement: element };
  context.after(() => { globalThis.document = before; });
  const { Berth } = await import("../src/components/faq/relief/berth.ts");
  const slot = (open) => {
    const inside = new Set();
    const host = { inside, closest: () => ({ dataset: open ? { open: "" } : {} }), querySelector: () => [...inside][0] ?? null, prepend(canvas) { canvas.remove(); inside.add(canvas); canvas.home = inside; } };
    return { place: { host, wide: false } };
  };
  for (const open of [true, false]) {
    for (const rested of [true, false]) {
      const [first, second] = [slot(open), slot(true)];
      const berth = new Berth();
      let finished = 0;
      berth.move(first.place.host, null, () => finished++);
      berth.show();
      assert.equal(berth.canvas.style.visibility, "");
      if (rested) berth.keep();
      berth.move(second.place.host, first, () => finished++);
      assert.equal(berth.canvas.style.visibility, "hidden", "la figura anterior no asoma");
      assert.deepEqual([...second.place.host.inside], [berth.canvas]);
      assert.equal(finished, Number(open && !rested), "solo se dibuja la que se va si sigue abierta y sin copia");
      assert.equal(first.place.host.inside.size, Number(open || rested));
      berth.show();
      assert.equal(berth.canvas.style.visibility, "");
    }
  }
});

test("un teléfono se mueve con menos muestras y en reposo las tiene todas", (context) => {
  const before = globalThis.window;
  context.after(() => { globalThis.window = before; });
  const device = (coarse, density) => { globalThis.window = { devicePixelRatio: density, scrollY: 0, matchMedia: () => ({ matches: coarse }) }; };
  const samplesOf = (density, ease) => {
    const canvas = { width: 0, height: 0 };
    sample(canvas, { width: 400, height: 260, density }, ease);
    return canvas.width / 400;
  };
  device(true, 3);
  const phone = new Thrift();
  assert.equal(phone.measure(1 / 60, true), 1, "desde el primer fotograma");
  assert.deepEqual([0, 1, 2].map((ease) => samplesOf(3, ease)), [3, 1.5, 1]);
  assert.deepEqual([mapOf(3, 3), mapOf(1.5, 3), mapOf(2.624, 2.625)], [3, 2, 2.625]);
  for (let i = 0; i < 3; i++) {
    globalThis.window.scrollY += 20;
    assert.equal(phone.measure(1 / 60, false), 1, "mientras se desplaza no se dibuja entera");
  }
  for (let i = 0; i < 6; i++) phone.measure(1 / 60, false);
  assert.equal(phone.measure(1 / 60, false), 0);
  for (let i = 0; i < 90; i++) phone.measure(1 / 30, true);
  assert.equal(phone.measure(1 / 30, true), 2, "si aun así va lento, baja otro escalón");
  device(false, 1);
  const desk = new Thrift();
  assert.deepEqual([desk.measure(1 / 60, true), desk.measure(1 / 60, false), samplesOf(1, 0), samplesOf(1, 1)], [0, 0, 2, 1.2]);
});

test("se piden la captura elegida y sus vecinas, y ninguna más", () => {
  const panels = Array.from({ length: 5 }, () => ({ dataset: {} }));
  const near = () => panels.flatMap(({ dataset }, i) => dataset.near === undefined ? [] : [i]);
  supplyAround({ querySelectorAll: () => panels }, 0);
  assert.deepEqual(near(), [0, 1, 4]);
  supplyAround({ querySelectorAll: () => panels }, 1);
  assert.deepEqual(near(), [0, 1, 2, 4]);
  const supply = read("src/components/projects/wall/supply.ts");
  assert.doesNotMatch(supply, /pointermove|pointerdown|mousemove/, "mover el puntero no es una intención");
  assert.match(supply, /saveData/);
});

// Un documento con lo justo para copiar piezas.
class FakeNode {
  constructor(tagName = "DIV", dataset = {}) {
    Object.assign(this, { tagName, dataset, children: [], id: "real", parentElement: null });
    this.style = { values: { "--at": "1" }, setProperty(name, value) { this.values[name] = value; }, getPropertyValue(name) { return this.values[name] ?? ""; } };
  }
  append(node) { this.children.push(node); node.parentElement = this; }
  remove() { const from = this.parentElement?.children; from?.splice(from.indexOf(this), 1); this.parentElement = null; }
  removeAttribute(name) { this[name] = ""; }
  querySelectorAll() { return []; }
  querySelector() { return {}; }
  getBoundingClientRect() { return { top: 100, height: 600 }; }
  cloneNode(deep) { const copy = new FakeNode(this.tagName, { ...this.dataset }); if (deep) for (const child of this.children) copy.append(child.cloneNode(true)); return copy; }
}

test("el ensayo pinta una pieza cada vez, no deja nada y termina con el primer gesto", async (context) => {
  const names = ["document", "scrollY", "addEventListener"];
  const before = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  context.after(() => names.forEach((name, i) => before[i] ? Object.defineProperty(globalThis, name, before[i]) : delete globalThis[name]));
  const frames = fakeFrames();
  let now = 0;
  context.mock.method(performance, "now", () => now);
  context.mock.method(performance, "getEntriesByType", () => [{}]);
  const page = new EventTarget();
  const body = new FakeNode("BODY");
  const track = new FakeNode("DIV", { track: "" });
  const piece = new FakeNode();
  track.append(piece);
  // El escenario del ensayo llega en una plantilla.
  const template = { content: { firstElementChild: new FakeNode() } };
  Object.assign(globalThis, {
    scrollY: 0, addEventListener: page.addEventListener.bind(page),
    document: { body, hidden: false, querySelector: (target) => target.startsWith("template") ? template : piece, createElement: () => new FakeNode() },
  });
  let most = 0;
  let seen = 0;
  // Una pieza puede sustituir a la anterior dentro del mismo fotograma.
  context.mock.method(body, "append", (node) => {
    FakeNode.prototype.append.call(body, node);
    most = Math.max(most, body.children.length);
    seen++;
  });
  const pass = async (count) => {
    for (let i = 0; i < count; i++) {
      now += 16;
      frames.next(16);
      await new Promise(setImmediate);
    }
  };
  void rehearse(new AbortController());
  await new Promise(setImmediate);
  await pass(10);
  const [stage] = body.children;
  assert.ok(stage.inert && stage.ariaHidden === "true");
  const [shell] = stage.children;
  assert.deepEqual([stage.style.top, stage.style.height, shell.style.top], ["400px", "2px", "-400px"], "entera, su imagen contaría como LCP");
  const at = () => shell.style.getPropertyValue("--at");
  assert.deepEqual([shell.id, shell.dataset.seen, at()], ["", undefined, "1"]);
  await pass(8);
  assert.deepEqual([shell.dataset.seen, at()], ["", "1.3"], "primero quieta y después movida");
  assert.equal(track.style.getPropertyValue("--at"), "1", "el muro de verdad no se toca");
  await pass(300);
  assert.deepEqual([most, seen, body.children.length], [1, 6, 0]);

  const interrupted = rehearse(new AbortController());
  await pass(10);
  assert.equal(body.children.length, 1);
  const pending = body.children[0].children[0];
  page.dispatchEvent(new Event("scroll"));
  assert.equal(body.children.length, 0, "se retira en el acto");
  await new Promise(setImmediate);
  assert.equal(frames.waiting, 0, "no retiene la cola ni mueve la copia tras el gesto");
  assert.equal(await interrupted, false);
  assert.equal(pending.dataset.seen, undefined);
  let ready = false;
  void calm().then(() => { ready = true; });
  await new Promise(setImmediate);
  await pass(7);
  assert.equal(ready, true, "la siguiente escena no espera al ensayo cancelado");
  await pass(100);
  assert.deepEqual([body.children.length, seen], [0, 7]);
  const moving = rehearse(new AbortController());
  await pass(17);
  assert.equal(body.children.length, 1);
  page.dispatchEvent(new Event("wheel"));
  await new Promise(setImmediate);
  assert.equal(frames.waiting, 0, "se cancela también el desplazamiento de la copia");
  assert.equal(await moving, false);
  assert.equal(body.children.length, 0);
  const touch = rehearse(new AbortController(), 0, true);
  await pass(100);
  assert.equal(await touch, true);
  assert.equal(seen, 10, "en táctil solo se preparan los dos paneles");
  globalThis.scrollY = 300;
  void rehearse(new AbortController());
  await pass(40);
  assert.equal(seen, 10, "con la página bajada ya no hace falta");
});

// Los pasos de un degradado, con los que el navegador añade en los extremos.
function stopsOf(text) {
  const parts = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || (text[i] === "," && !depth)) { parts.push(text.slice(from, i).trim()); from = i + 1; }
    else depth += { "(": 1, ")": -1 }[text[i]] ?? 0;
  }
  const colors = parts.filter((part) => /^(?:#|rgb|white|black|transparent)/.test(part));
  const place = (color) => /(?:\)|\s)\s*(?:[-\d.]+%|calc\(.*\)|var\(--[\w-]+-stop\))$/.test(color) && !/^rgb\([^()]*(?:\([^()]*\)[^()]*)*\)$/.test(color);
  return colors.length + (place(colors[0]) ? 1 : 0) + (place(colors.at(-1)) ? 1 : 0);
}

function gradientsOf(file) {
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(css, /color-mix|oklab/);
  const gradients = [];
  for (const { index, 0: head } of css.matchAll(/(?:linear|radial)-gradient\(/g)) {
    let depth = 1;
    let end = index + head.length;
    while (depth) depth += { "(": 1, ")": -1 }[css[end++]] ?? 0;
    gradients.push(css.slice(index + head.length, end - 1));
  }
  return gradients;
}

test("los degradados de la luz y de los reflejos son de la misma clase para la gráfica", () => {
  const light = gradientsOf("src/components/hero/light.module.css");
  assert.ok(light.length > 10);
  const rest = gradientsOf("src/components/projects/wall/rest.module.css");
  assert.equal(rest.filter((text) => text.startsWith("58deg")).length, 2, "el reflejo va partido en dos");
  for (const text of [...light, ...rest]) assert.ok(stopsOf(text) <= 8, `${stopsOf(text)} pasos: ${text.slice(0, 80)}`);
});

test("las fuentes de entrada llevan todas las letras que se escriben y las originales se conservan", async () => {
  const fonts = "src/styles/fonts/";
  for (const name of ["geist-latin", "newsreader-latin-italic"]) {
    const [whole, text, more] = ["", "-text", "-more"].map((end) => statSync(file(`${fonts}${name}${end}.woff2`)).size);
    assert.ok(text < whole * 0.8 && more < whole);
  }
  const [, list] = read("scripts/fonts/split.py").match(/map\(ord, "([^"]+)"/);
  const written = new Set([...JSON.parse(`"${list}"`), ...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i))]);
  const copies = readdirSync(file("src/lib"), { recursive: true }).map((name) => `src/lib/${name.replaceAll("\\", "/")}`).filter((name) => name.endsWith(".ts") && existsSync(file(name)));
  for (const name of copies) {
    const code = read(name).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    for (const letter of code.replace(/\s/g, " ")) assert.ok(written.has(letter), `${name}: «${letter}» no está en la fuente de entrada`);
  }
});

/* Dentro del sitio, una fuente adelantada hace que Chrome descarte la rueda a los
   1,5 s de abrir la página. Ver `server/site.ts`. */
test("las fuentes se adelantan a quien llega de fuera y nunca al pasar de una página a otra", async () => {
  const early = async (path, sent = {}) => {
    const page = await fetch(new URL(path, base), { headers: sent });
    const [head] = (await page.text()).split("</head>");
    const fonts = [...(page.headers.get("link") ?? "").matchAll(/<([^>]+)>; rel=preload; as=font/g)].map(([, href]) => href);
    assert.doesNotMatch(head, /rel="preload"/, "en el HTML, que es el mismo para todos, adelantaría siempre");
    return { head, fonts };
  };
  for (const path of ["/?lang=es", "/proyectos/fdi?lang=en"]) {
    const { head, fonts } = await early(path, { "Sec-Fetch-Site": "none" });
    assert.equal(fonts.length, 2, "solo se adelantan los dos archivos de texto");
    for (const href of fonts) {
      assert.match(href, /-text\./);
      assert.ok(head.includes(href), `${href} no es la que piden los estilos`);
      assert.equal((await fetch(new URL(href, base), { method: "HEAD" })).headers.get("content-type"), "font/woff2");
    }
    for (const sent of [{ "Sec-Fetch-Site": "same-origin" }, { "Sec-Fetch-Site": "none", "Sec-Purpose": "prefetch" }]) {
      const inside = await early(path, sent);
      assert.deepEqual(inside.fonts, [], `${path} ${JSON.stringify(sent)}`);
    }
  }
});
