import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import { shortName } from "../server/names.ts";
import { afterPaint, landsBelow } from "../src/scripts/after-paint.ts";

// Qué se monta antes de la primera pintura y qué puede esperar.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");

/* Lo que el navegador ofrece y Node.js no. Al terminar cada prueba se retira. */
const FAKES = ["location", "scrollY", "document", "requestAnimationFrame"];

function visit(t, { hash = "", y = 0, type = "navigate", hidden = false } = {}) {
  const frames = [];
  Object.assign(globalThis, { location: { hash }, scrollY: y, document: { hidden }, requestAnimationFrame: (task) => frames.push(task) });
  /* Solo este método: `fetch` usa los demás. */
  performance.getEntriesByType = () => [{ type }];
  t.after(() => {
    for (const name of FAKES) delete globalThis[name];
    delete performance.getEntriesByType;
  });
  return frames;
}

test("lo que queda bajo la portada espera al primer fotograma y va por partes", async (t) => {
  const frames = visit(t);
  const done = [];
  afterPaint([() => done.push(1), () => done.push(2), () => done.push(3)]);
  await wait(10);
  assert.deepEqual(done, [], "antes de pintar no se monta nada");
  frames[0]();
  assert.deepEqual(done, [], "ni dentro del propio fotograma");
  await wait(60);
  assert.deepEqual(done, [1, 2, 3]);
});

test("en una pestaña de fondo no se esperan fotogramas", async (t) => {
  const frames = visit(t, { hidden: true });
  const done = [];
  afterPaint([() => done.push(1), () => done.push(2)]);
  await wait(30);
  assert.deepEqual([done, frames.length], [[1, 2], 0]);
});

test("si la página se abre más abajo, todo se monta antes de pintar", async (t) => {
  const root = (seen) => ({ querySelector: () => seen ? {} : null });
  const cases = [[{}, false, false], [{ hash: "#faq" }, false, true], [{ y: 900 }, false, true],
    [{ type: "back_forward" }, false, true], [{ type: "reload" }, false, true], [{}, true, true]];
  for (const [options, seen, expected] of cases) {
    visit(t, options);
    assert.equal(landsBelow(root(seen)), expected, JSON.stringify(options));
  }
});

test("cada clase recibe un nombre corto, válido y siempre el mismo", () => {
  const file = `${process.cwd()}/src/components/hero/hero.module.css`;
  assert.match(shortName("title", file), /^[a-z][a-z0-9]{4}$/i);
  assert.equal(shortName("title", file), shortName("title", `${file}?used`));
  assert.notEqual(shortName("title", file), shortName("lead", file));
});

test("el HTML no lleva nombres largos ni comentarios en sus guiones", async () => {
  for (const path of ["/?lang=es", "/proyectos/fdi?lang=en"]) {
    const html = await (await fetch(new URL(path, base))).text();
    assert.doesNotMatch(html, /class="_\w+_[a-z0-9]{5}_\d+/);
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => code);
    assert.ok(scripts.length);
    for (const code of scripts) assert.doesNotMatch(code, /\/\*|\n\s{2,}/);
  }
});

test("los pesos que declaran las hojas son los que llevan las fuentes", () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const weights = read("scripts/fonts/split.py").match(/WEIGHTS = (.*)/)[1];
  for (const [name, sheet] of [["geist-latin", "geist"], ["newsreader-latin-italic", "newsreader"]]) {
    const [, min, max] = weights.match(new RegExp(`"${name}": \\((\\d+), \\d+, (\\d+)\\)`));
    const declared = [...read(`src/styles/fonts/${sheet}.module.css`).matchAll(/font-weight: ([\d ]+);/g)].map(([, range]) => range);
    assert.deepEqual(declared, [`${min} ${max}`, `${min} ${max}`]);
  }
});
