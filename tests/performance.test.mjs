import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Euler, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import "./resolve.mjs";
import { fakeFrames, fakeGl } from "./fake-gl.mjs";

const { BrainScene } = await import("../src/components/brain/scene/brain-scene.ts");
const { CAMERA, POSE, TILT } = await import("../src/components/brain/scene/config.ts");
const { clipOf, poseOf, PROJECTION } = await import("../src/components/brain/scene/pose.ts");
const { decodeSurface } = await import("../src/components/brain/scene/surface.ts");
const { calm } = await import("../src/scripts/calm.ts");
const { Errand } = await import("../src/scripts/errand.ts");
const { Workshop } = await import("../src/components/faq/relief/figures/solids.ts");
const { Painter } = await import("../src/components/faq/relief/painter.ts");
const { compiled, programOf } = await import("../src/components/faq/relief/program.ts");
const { figureOf } = await import("../src/components/faq/relief/shapes.ts");
const { Studio } = await import("../src/components/faq/relief/studio.ts");
const { Surface } = await import("../src/components/faq/relief/surface.ts");

// Lo que mantiene ligera la página, sin navegador. Ver PERFORMANCE.md.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const close = (a, b) => a.length === b.length && a.every((value, i) => Math.abs(value - b[i]) < 1e-6);

// Un worker que solo guarda lo que le piden.
class FakeWorker {
  static all = [];
  sent = [];
  gone = false;
  constructor() { FakeWorker.all.push(this); }
  postMessage(message) { this.sent.push(message); }
  terminate() { this.gone = true; }
}
globalThis.Worker = FakeWorker;

test("las matrices del cerebro son las de una cámara en perspectiva y un giro XYZ", () => {
  const camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far);
  assert.ok(close([...PROJECTION], camera.projectionMatrix.toArray()));
  const moment = { time: 1.7, formation: 1, tiltX: { value: 0.6 }, tiltY: { value: -0.4 } };
  const { view, turn } = poseOf(moment);
  const spin = new Euler(POSE.pitch - 0.4 * TILT.pitch, POSE.yaw + 0.6 * TILT.yaw + Math.sin(1.7 * 0.28) * TILT.sway, POSE.roll + 0.6 * TILT.roll);
  const expected = new Matrix4().compose(new Vector3(view[12], view[13], -CAMERA.distance), new Quaternion().setFromEuler(spin), new Vector3(1, 1, 1));
  assert.ok(close(view, expected.toArray()));
  assert.ok(close(turn, [0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => view[i])));
  assert.ok(close(clipOf(view), camera.projectionMatrix.clone().multiply(expected).toArray()));
});

test("el cerebro no carga ninguna biblioteca 3D", () => {
  const files = readdirSync(new URL("../src/components/brain", import.meta.url), { recursive: true }).filter((name) => /\.tsx?$/.test(name));
  for (const name of files) assert.doesNotMatch(read(`src/components/brain/${name.replaceAll("\\", "/")}`), /from "three/, name);
});

test("el lienzo del cerebro ocupa su capa, tenga los píxeles que tenga", () => {
  const [, rule] = read("src/components/brain/brain.module.css").match(/\.canvas > canvas \{([^}]*)\}/);
  assert.match(rule, /width: 100%;/);
  assert.match(rule, /height: 100%;/);
});

// La escena del cerebro con un WebGL y un worker de mentira.
const file = readFileSync(new URL("../src/assets/hero/brain-surface.bin", import.meta.url));
function openBrain(options) {
  const frames = fakeFrames();
  const fake = fakeGl(options);
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
  const surface = decodeSurface(buffer);
  let ready = 0;
  const scene = new BrainScene({
    canvas: fake.canvas, loaded: { buffer, surface }, entrance: () => "still", onReady: () => ready++, onFailure() {},
    pointer: { x: 0, y: 0, inside: false, taps: 0, tapX: 0, tapY: 0 },
  });
  const worker = FakeWorker.all.at(-1);
  scene.resize(100, 1);
  const answer = () => worker.onmessage({ data: { kind: "spontaneous", delay: new Uint8Array(surface.count) } });
  return { ...fake, frames, scene, worker, answer, get ready() { return ready; } };
}

test("el cerebro no dibuja hasta que se compila, se detiene en pausa y lo libera todo", () => {
  let done = false;
  const brain = openBrain({ compiled: () => done });
  brain.answer();
  brain.scene.setRunning(true);
  for (let i = 0; i < 5; i++) brain.frames.next();
  assert.equal(brain.count("drawArrays"), 0);
  assert.equal(brain.count("getUniformLocation"), 0, "preguntar antes detendría la página");
  done = true;
  brain.frames.next();
  assert.equal(brain.count("drawArrays"), 3, "profundidad, sombra y grano");
  assert.equal(brain.ready, 1);
  brain.frames.next();
  assert.equal(brain.frames.waiting, 1);
  brain.scene.setRunning(false);
  brain.frames.next();
  const drawn = brain.count("drawArrays");
  assert.equal(brain.frames.waiting, 0, "fuera de pantalla no pide fotogramas");
  brain.frames.next();
  assert.equal(brain.count("drawArrays"), drawn);
  brain.scene.dispose();
  assert.ok(brain.state.lost && brain.worker.gone);
});

test("el cerebro recupera la calidad al volver, dos veces como mucho", () => {
  const { canvas, frames, scene, answer } = openBrain();
  answer();
  scene.setRunning(true);
  frames.next();
  const full = canvas.width;
  assert.equal(full, 200);
  const slow = () => { for (let i = 0; i < 100; i++) frames.next(1000 / 25); };
  const leave = () => { scene.setRunning(false); frames.next(); scene.setRunning(true); };
  for (const retry of [1, 2]) {
    slow();
    assert.ok(canvas.width < full);
    leave();
    assert.equal(canvas.width, full, `vuelta ${retry}`);
  }
  slow();
  leave();
  assert.ok(canvas.width < full, "un equipo lento se queda en su escalón");
  scene.dispose();
});

test("un programa se usa cuando está compilado y sin esa ayuda se da por listo", () => {
  let done = false;
  const { gl, count, state } = fakeGl({ compiled: () => done });
  const { start } = programOf(gl, "", "", ["view"]);
  assert.equal(compiled(gl), false);
  done = true;
  assert.equal(compiled(gl), true);
  start();
  start();
  assert.equal(count("getUniformLocation"), 1);
  done = false;
  programOf(gl, "", "", []);
  assert.equal(compiled(gl), false);
  state.lost = true;
  assert.equal(compiled(gl), true, "un contexto perdido no deja a nadie esperando");
  const old = fakeGl({ parallel: false, compiled: () => false });
  programOf(old.gl, "", "", []);
  assert.equal(compiled(old.gl), true);
});

test("la figura devuelve su memoria fuera de pantalla y la pide al volver", () => {
  const { gl, canvas, calls, count } = fakeGl();
  const painter = new Painter(canvas);
  const view = { width: 884, height: 522, center: 440, half: 332, density: 1 };
  Object.assign(canvas, { width: 1768, height: 1044 });
  const surface = new Surface(view, new Studio());
  painter.load(surface.grid.places);
  surface.settle(figureOf("errors"), 400);
  surface.step(0);
  const held = () => calls.filter(([name]) => name === "renderbufferStorageMultisample").slice(-2).map((args) => args[4] * args[5]);
  painter.draw(surface, true);
  assert.ok(held().every((points) => points > 1e4));
  const sent = count("bufferData");
  const { strokes } = surface.illustration.pen;
  assert.ok(strokes.every(({ solid }) => !solid.faces.length && !solid.lines.length), "la copia de la página se libera");
  painter.rest();
  assert.deepEqual(held(), [1, 1]);
  // Tras devolver la memoria, un hueco sin figura todavía se borra en el lienzo visible.
  const empty = new Surface(view, new Studio(), surface.grid);
  empty.step(0);
  const from = calls.length;
  painter.draw(empty, true);
  let target = "sin decidir";
  for (const [name, ...args] of calls.slice(from)) {
    if (name === "bindFramebuffer") target = args[1];
    if (/^(clear|drawArrays)$/.test(name)) assert.equal(target, null, name);
  }
  painter.draw(surface, true);
  assert.ok(held().every((points) => points > 1e4));
  assert.equal(count("bufferData"), sent, "los cuerpos se suben una sola vez");
  painter.dispose();
  assert.ok(gl.isContextLost());
});

test("la construcción de una figura cede el paso cuando se acaba el tiempo", () => {
  const make = new Workshop(1);
  let built = 0;
  for (let i = 0; i < 6; i++) make.ball(4);
  while (make.work(0)) built++;
  assert.equal(built, 11, "seis cuerpos, en grano y en superficie");
  for (let i = 0; i < 6; i++) make.ball(4);
  assert.equal(make.work(1000), false);
});

test("un encargo atiende solo lo último y despide al worker al acabar", () => {
  const got = [];
  const errand = new Errand(() => new FakeWorker(), (reply, order) => got.push([reply, order]), () => got.push("fallo"));
  errand.ask("a");
  const worker = FakeWorker.all.at(-1);
  errand.ask("b");
  errand.ask("c");
  assert.deepEqual(worker.sent, ["a"]);
  worker.onmessage({ data: 1 });
  assert.deepEqual([worker.sent, got], [["a", "c"], []]);
  worker.onmessage({ data: 2 });
  assert.deepEqual(got, [[2, "c"]]);
  assert.ok(worker.gone);
  errand.ask("d");
  const other = FakeWorker.all.at(-1);
  assert.notEqual(other, worker);
  other.onerror();
  assert.ok(other.gone && got.at(-1) === "fallo");
});

test("las escenas esperan a la primera pintura y a que los fotogramas lleguen a su ritmo", async (context) => {
  const frames = fakeFrames();
  let now = 0;
  let painted = false;
  context.mock.method(performance, "now", () => now);
  context.mock.method(performance, "getEntriesByType", () => painted ? [{}] : []);
  const before = globalThis.PerformanceObserver;
  globalThis.PerformanceObserver = { supportedEntryTypes: ["paint"] };
  context.after(() => { globalThis.PerformanceObserver = before; });
  let done = false;
  const wait = () => { done = false; now = 0; void calm().then(() => { done = true; }); };
  const pass = async (count, ms) => { for (let i = 0; i < count && frames.waiting; i++) { now += ms; frames.next(ms); await null; } };
  wait();
  await pass(20, 16);
  assert.equal(done, false, "aún no se ha pintado nada");
  painted = true;
  await pass(4, 16);
  await pass(1, 120);
  await pass(4, 16);
  assert.equal(done, false, "un parón vuelve a empezar la cuenta");
  await pass(3, 16);
  assert.equal(done, true);
  context.after(() => { delete globalThis.scrollY; });
  globalThis.scrollY = 0;
  wait();
  for (let i = 0; i < 70; i++) { globalThis.scrollY += 20; await pass(1, 16); }
  assert.equal(done, false, "no se crea nada a mitad de un desplazamiento");
  await pass(8, 16);
  assert.equal(done, true, "al detenerse, sigue");
});

test("la luz de la portada se recompone a la vez, ocho veces por segundo", () => {
  const css = read("src/components/hero/light.module.css");
  const beats = [...css.matchAll(/animation: luz(?:Sway|Breathe) (\d+)s steps\((\d+)\)(?: -(\d+)s)? infinite alternate/g)];
  assert.equal(beats.length, 3);
  for (const [, seconds, steps, delay = 0] of beats) {
    // Cuatro tramos por recorrido y los mismos pasos en cada uno.
    assert.equal(1000 * seconds / 4 / steps, 125);
    assert.equal(1000 * delay % 125, 0);
  }
});

test("la onda del botón no pide a la gráfica nada nuevo al pulsar", () => {
  const [, rule] = read("src/components/ui/sinapsis/sinapsis.module.css").match(/\.wave \{([^}]*)\}/);
  assert.match(rule, /closest-side/);
  assert.match(rule, /transparent\s*\);/);
  assert.doesNotMatch(rule, /border-radius/);
});

test("al abrir solo se pide la captura que está delante", async () => {
  const track = (html) => html.match(/<[^>]*data-track[^>]*>/)[0];
  const [top, back] = await Promise.all(["/?lang=es", "/?lang=es&project=fdi"].map(async (path) => (await fetch(new URL(path, base))).text()));
  assert.doesNotMatch(track(top), /data-near/);
  assert.match(track(back), /data-near/);
  const section = top.match(/<section id="projects".*?<\/section>/s)[0];
  for (const [image] of section.matchAll(/<img [^>]*>/g)) assert.match(image, /loading="lazy"/);
  const sheets = [...top.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => css);
  assert.ok(sheets.some((css) => /\[data-track\]:not\(\[data-near\]\)[^{]*picture\{display:none\}/.test(css.replace(/\s*([{}:;])\s*/g, "$1").replace(/;\}/g, "}"))));
});
