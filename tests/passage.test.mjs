import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import "./resolve.mjs";

// El paso entre secciones desde el pie, con una página de mentira. Ver DESIGN.md.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:4321");
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const tick = () => new Promise(setImmediate);

class FakeElement extends EventTarget {
  constructor(id = "") { super(); this.id = id; this.placed = 0; this.dataset = {}; this.log = []; }
  scrollIntoView({ behavior }) { assert.equal(behavior, "instant"); this.placed++; }
  querySelectorAll() { return [this.title ??= { focus: (options) => { assert.equal(options.preventScroll, true); document.activeElement = this.title; } }]; }
  getBoundingClientRect() { return this.box ?? { left: 0, right: 0, top: 0, bottom: 0 }; }
  closest() { return null; }
}

// Una animación que termina cuando la prueba lo pide.
class FakeAnimation {
  constructor(frames, options) {
    Object.assign(this, { frames, id: options.id, options, playState: "running" });
    this.finished = new Promise((done, fail) => Object.assign(this, { done, fail }));
    this.finished.catch(() => {});
  }
  finish() { this.playState = "finished"; this.done(); }
  cancel() { if (this.playState !== "idle") { this.playState = "idle"; this.fail(new Error("cancelada")); } }
}

const sections = {};
let still, transitions, animations, frames, passage, stops;

beforeEach(async () => {
  for (const id of ["projects", "faq", "contact"]) sections[id] = new FakeElement(id);
  still = false; transitions = []; animations = []; frames = [];
  const body = new FakeElement();
  Object.assign(body, { getAnimations: () => animations.filter(({ playState }) => playState !== "idle"), animate(...args) { const animation = new FakeAnimation(...args); animations.push(animation); return animation; } });
  globalThis.window = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: still }), innerWidth: 1440 });
  globalThis.document = { body, documentElement: new FakeElement("html"), activeElement: null, getElementById: (id) => sections[id] ?? null, getAnimations: () => [], elementFromPoint: () => null };
  globalThis.location = { hash: "", pathname: "/", search: "?lang=es" };
  globalThis.history = { entries: [], pushState(_state, _title, url) { this.entries.push(url); location.hash = url.startsWith("#") ? url : ""; } };
  globalThis.getComputedStyle = () => ({ opacity: "1" });
  globalThis.requestAnimationFrame = (call) => frames.push(call);
  globalThis.KeyframeEffect = class {};
  globalThis.ViewTransition = class { get types() { return new Set(); } };
  // Cada prueba empieza sin secciones conocidas.
  if (!passage) {
    // Lo que el enlace recibe del navegador, por su nombre.
    const heard = {};
    (await import("../src/scripts/passage/passage.ts")).bindPassage({ addEventListener: (type, listener) => { heard[type] = listener; } });
    passage = { onClick: heard.click, onPointerEnter: heard.pointerenter, onFocus: heard.focus };
  }
  stops ??= await import("../src/scripts/passage/stops.ts");
});

// La API del navegador: el cambio se aplica un instante después.
function withApi() {
  document.startViewTransition = ({ types, update }) => {
    const transition = { types, skipped: false };
    transition.finished = new Promise((done) => { transition.end = done; });
    transition.ready = Promise.resolve().then(update);
    transition.skipTransition = () => { transition.skipped = true; transition.end(); };
    transitions.at(-1)?.skipTransition();
    transitions.push(transition);
    return transition;
  };
}

function press(hash, extra = {}) {
  const event = { currentTarget: Object.assign(new FakeElement(), { hash }), detail: 1, clientX: 10, clientY: 10, prevented: false, preventDefault() { this.prevented = true; }, ...extra };
  passage.onClick(event);
  return event;
}
const point = (type, x, y, detail = 1) => Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: y, detail });
const beat = async (times) => { for (let i = 0; i < times; i++) { for (const call of frames.splice(0)) call(0); await tick(); } };

test("coloca la sección sin recorrido, con su dirección y su foco", async () => {
  withApi();
  const { prevented } = press("#faq");
  await tick();
  assert.ok(prevented);
  assert.deepEqual(transitions[0].types, ["passage"]);
  assert.equal(sections.faq.placed, 1);
  assert.deepEqual(history.entries, ["#faq"]);
  assert.equal(document.activeElement, sections.faq.title);
});

test("Inicio quita el ancla y conserva el idioma", async () => {
  withApi();
  location.hash = "#faq";
  press("#top");
  await tick();
  assert.deepEqual(history.entries, ["/?lang=es"]);
  assert.equal(document.body.placed, 1);
});

test("gana el último enlace y el anterior no deja rastro", async () => {
  withApi();
  press("#projects");
  press("#contact");
  await tick();
  assert.deepEqual(history.entries, ["#contact"]);
  assert.equal(sections.projects.placed, 0);
  assert.equal(sections.contact.placed, 1);
  assert.ok(transitions[0].skipped);
  assert.ok(!transitions[1].skipped);
});

test("con una tecla de abrir aparte, o hacia otra página, el enlace es del navegador", () => {
  withApi();
  for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) assert.ok(!press("#faq", { [key]: true }).prevented);
  assert.ok(!press("#no-existe").prevented);
  assert.equal(transitions.length, 0);
});

test("con movimiento reducido llega en el acto, sin animar", () => {
  withApi();
  still = true;
  press("#faq");
  assert.equal(sections.faq.placed, 1);
  assert.equal(transitions.length + animations.length, 0);
});

test("Escape, Atrás y pulsar el destino terminan la fusión", async () => {
  withApi();
  for (const event of [Object.assign(new Event("keydown"), { key: "Escape" }), new Event("popstate")]) {
    press("#faq");
    await tick();
    window.dispatchEvent(event);
    assert.ok(transitions.at(-1).skipped, event.type);
  }
  press("#faq");
  await tick();
  await beat(6); // La vista anterior ya se ha ido
  window.dispatchEvent(point("pointerdown", 400, 300));
  assert.ok(transitions.at(-1).skipped);
});

test("Atrás anula un cambio que no ha llegado a hacerse", async () => {
  withApi();
  press("#projects");
  window.dispatchEvent(new Event("popstate"));
  await tick();
  assert.equal(sections.projects.placed, 0);
  assert.deepEqual(history.entries, []);
});

test("el segundo clic de uno doble no toca lo que haya aparecido", async () => {
  withApi();
  press("#faq");
  await tick();
  await beat(6);
  const near = point("click", 12, 9, 2);
  window.dispatchEvent(near);
  assert.ok(near.defaultPrevented);
  assert.ok(!transitions.at(-1).skipped);
  const enter = point("click", 0, 0, 0);
  window.dispatchEvent(enter);
  assert.ok(!enter.defaultPrevented);
});

test("mientras se ve la vista anterior mandan sus enlaces", async () => {
  withApi();
  globalThis.MouseEvent = class extends Event { constructor(type, { detail, clientX, clientY }) { super(type, { bubbles: true, cancelable: true }); Object.assign(this, { detail, clientX, clientY }); } };
  const other = Object.assign(new FakeElement(), { box: { left: 100, right: 160, top: 0, bottom: 20 } });
  let clicks = 0;
  other.addEventListener("click", () => clicks++);
  const link = Object.assign(new FakeElement(), { hash: "#projects", closest: () => ({ querySelectorAll: () => [other] }) });
  press("#projects", { currentTarget: link });
  window.dispatchEvent(point("pointerdown", 130, 10));
  const click = point("click", 130, 10);
  window.dispatchEvent(click);
  assert.ok(click.defaultPrevented);
  assert.equal(clicks, 1);
});

test("si cambia el ancho durante la fusión, la sección se vuelve a colocar", async () => {
  withApi();
  press("#contact");
  await tick();
  window.dispatchEvent(new Event("resize")); // La barra del navegador solo cambia el alto
  assert.equal(sections.contact.placed, 1);
  window.innerWidth = 844;
  window.dispatchEvent(new Event("resize"));
  assert.equal(sections.contact.placed, 2);
});

test("sin la API se apaga, cambia y se enciende, sin dejar nada en la página", async () => {
  press("#faq");
  assert.equal(sections.faq.placed, 0);
  const [out] = animations;
  assert.deepEqual(out.frames.opacity, [1, 0]);
  out.finish();
  await tick();
  assert.equal(sections.faq.placed, 1);
  await beat(6);
  const entering = animations.at(-1);
  assert.deepEqual(entering.frames.opacity, [0, 1]);
  assert.equal(out.playState, "idle");
  assert.equal(entering.options.fill, undefined);
  entering.finish();
});

test("sin la API, otro enlace a mitad toma el relevo desde donde esté", async () => {
  press("#projects");
  globalThis.getComputedStyle = () => ({ opacity: "0.4" });
  press("#contact");
  await tick();
  const [first, second] = animations;
  assert.equal(first.playState, "idle");
  assert.deepEqual(second.frames.opacity, [0.4, 0]);
  second.finish();
  await tick();
  assert.equal(sections.projects.placed, 0);
  assert.equal(sections.contact.placed, 1);
});

test("sin la API, un fallo al llegar no deja la página invisible", async () => {
  sections.faq.scrollIntoView = () => { throw new Error("fallo"); };
  press("#faq");
  animations[0].finish();
  await tick();
  assert.equal(animations[0].playState, "idle");
  assert.deepEqual(animations.at(-1).frames.opacity, [0, 1]);
});

test("veinte cambios seguidos terminan y no dejan escuchas ni animaciones", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  // Cuántas escuchas quedan en la ventana, también las que se retiran con una señal.
  const held = new Set();
  const listen = window.addEventListener.bind(window);
  window.addEventListener = (type, call, options = {}) => {
    const own = Symbol(type);
    held.add(own);
    options.signal?.addEventListener("abort", () => held.delete(own));
    listen(type, call, options);
  };
  for (const native of [true, false]) {
    if (native) withApi();
    else delete document.startViewTransition;
    for (let i = 0; i < 20; i++) {
      press(["#projects", "#faq", "#contact"][i % 3], { clientX: i * 90 });
      await tick();
      if (i % 4 === 3) window.dispatchEvent(Object.assign(new Event("keydown"), { key: "Escape" }));
    }
    for (const { end } of transitions) end();
    for (let i = 0; i < 6; i++) {
      for (const animation of animations) if (animation.playState === "running") animation.finish();
      await beat(6);
      context.mock.timers.tick(1000);
      await tick();
    }
    assert.equal(held.size, 0, native ? "con la API" : "sin la API");
  }
  assert.ok(animations.every(({ playState }) => playState !== "running"));
  assert.equal(location.hash, "#faq");
});

test("cada sección se prepara y se asienta por su cuenta", () => {
  const calls = [];
  const leave = stops.register("#faq", { approach: () => calls.push("prepara"), arrive: () => calls.push("asienta") });
  passage.onPointerEnter({ currentTarget: { hash: "#faq" } });
  passage.onFocus({ currentTarget: { hash: "#contact" } });
  stops.tell("#faq", "arrive");
  leave();
  stops.tell("#faq", "arrive");
  assert.deepEqual(calls, ["prepara", "asienta"]);
});

test("los tiempos están entre los acordados y solo se animan opacidad y escala", () => {
  const css = read("src/scripts/passage/passage.css");
  const times = (name) => css.match(new RegExp(`animation: ${name} (\\d+)ms [^;]*?\\)(?: (\\d+)ms)? both`)).slice(1).map((time) => Number(time ?? 0));
  const [out] = times("passage-out");
  const [enter, wait] = times("passage-in");
  assert.ok(out >= 200 && out <= 350);
  assert.ok(enter >= 350 && enter <= 550);
  assert.ok(wait < out, "las dos vistas se solapan");
  assert.ok(enter + wait >= 400 && enter + wait <= 700);
  for (const [, body] of css.matchAll(/@keyframes[^{]*\{([\s\S]*?)\n\}/g)) for (const [, name] of body.matchAll(/([a-z-]+):/g)) assert.ok(["opacity", "transform"].includes(name), name);
  assert.doesNotMatch(css, /blur|infinite/);
});

test("lo usan el menú, el pie, su flecha y «Hablemos de tu proyecto»", () => {
  for (const path of ["footer/SiteFooter.astro", "ui/sinapsis/Sinapsis.astro"]) assert.match(read(`src/components/${path}`), /<a [^>]*data-passage/);
  for (const path of ["footer/footer.ts", "header/navigation/navigation.ts"]) assert.match(read(`src/components/${path}`), /bindPassage\(/);
  assert.match(read("src/scripts/home.ts"), /a\[data-passage\][\s\S]*bindPassage\(link\)/);
  assert.match(read("src/components/projects/transitions/PageTransitions.astro"), /"#contact"[^}]*types\.add\("passage"\)/);
});

test("sin JavaScript los enlaces del pie siguen siendo anclas", async () => {
  for (const lang of ["es", "en"]) {
    const html = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    const nav = html.match(/<footer[\s\S]*?<\/footer>/)[0].match(/<nav[\s\S]*?<\/nav>/)[0];
    assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(([, href]) => href).slice(0, 4).sort(), ["#contact", "#faq", "#projects", "#top"]);
    for (const id of ["projects", "faq", "contact"]) assert.match(html, new RegExp(`id="${id}"`));
  }
});
