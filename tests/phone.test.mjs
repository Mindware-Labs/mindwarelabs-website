import "./resolve.mjs";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

/* Lo que hace la portada en un teléfono, con una ventana simulada de 800 px. */
const HEIGHT = 800;
const PAGE = 9000;

const element = () => {
  const heard = {};
  return { heard, dataset: {}, offsetWidth: 0, querySelector: () => null, addEventListener: (type, listener) => { heard[type] = listener; } };
};

function phone() {
  const view = element();
  Object.assign(view, { scrollY: 0, innerHeight: HEIGHT, matchMedia: () => ({ matches: true, addEventListener() {} }), scrollBy: (move) => { view.moved = move; } });
  globalThis.window = view;
  globalThis.document = { activeElement: null, scrollingElement: { scrollHeight: PAGE } };
  return view;
}

afterEach(() => { delete globalThis.window; delete globalThis.document; });

async function header() {
  const view = phone();
  const bar = element();
  (await import("../src/components/header/return.ts")).mountReturn(bar);
  const to = (...stops) => { for (const y of stops) { view.scrollY = y; view.heard.scroll(); } };
  return { bar, to, pinned: () => "pinned" in bar.dataset, shown: () => "shown" in bar.dataset };
}

test("la cabecera vuelve al subir y se retira al bajar", async () => {
  const { to, pinned, shown } = await header();
  to(400);
  assert.equal(pinned(), false, "en la primera pantalla sigue en su sitio");
  to(900, 3000);
  assert.deepEqual([pinned(), shown()], [true, false]);
  to(2970);
  assert.equal(shown(), false, "un temblor del dedo no la llama");
  to(2940);
  assert.equal(shown(), true);
  to(2945);
  assert.equal(shown(), true);
  to(2960);
  assert.equal(shown(), false);
  to(2800, 300, 340);
  assert.equal(shown(), true, "cerca del principio no se retira");
  to(0);
  assert.deepEqual([pinned(), shown()], [false, false]);
});

test("la cabecera no estorba al escribir, con el menú abierto ni en el rebote final", async () => {
  const { bar, to, shown } = await header();
  to(900, 3000);
  document.activeElement = { matches: () => true };
  to(2800);
  assert.equal(shown(), false);
  document.activeElement = null;
  to(2700);
  assert.equal(shown(), true);
  bar.querySelector = () => ({});
  to(2900);
  assert.equal(shown(), true);
  bar.querySelector = () => null;
  to(PAGE - HEIGHT, PAGE - HEIGHT + 90, PAGE - HEIGHT);
  assert.equal(shown(), false);
});

test("al llegar a una sección por un enlace no tapa su título", async () => {
  const { to, shown } = await header();
  to(900, 5000, 4000);
  assert.equal(shown(), true);
  window.scrollY = 2000;
  (await import("../src/scripts/passage/stops.ts")).tell("#projects", "arrive");
  to(2000);
  assert.equal(shown(), false);
});

test("una respuesta que se abre abajo sube a la vista sin perder la pregunta", async () => {
  const { bring } = await import("../src/components/faq/bring.ts");
  const open = (top, copy) => {
    const view = phone();
    const parts = { "[data-question]": { getBoundingClientRect: () => ({ top, bottom: top + 64 }) }, "[data-copy]": { offsetHeight: copy }, "[data-slot]": { offsetHeight: 250 } };
    bring({ querySelector: (name) => parts[name] });
    return view.moved?.top;
  };
  assert.equal(open(100, 200), undefined);
  assert.equal(open(500, 200), 230);
  assert.equal(open(500, 900), 484, "si no cabe, la pregunta queda arriba");
});
