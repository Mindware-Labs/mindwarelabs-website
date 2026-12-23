import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve.mjs";
import { en } from "../lib/faq/en.ts";
import { es } from "../lib/faq/es.ts";
import { faqKeys } from "../lib/faq/types.ts";

const { figureOf } = await import("../components/home/faq/relief/shapes.ts");
const { Surface } = await import("../components/home/faq/relief/surface.ts");

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

for (const [lang, messages] of Object.entries({ es, en })) {
  test(`las preguntas y sus respuestas llegan completas desde el servidor (${lang})`, async () => {
    const html = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    assert.ok(html.indexOf('<section id="faq"') > html.indexOf('<section id="projects"'));
    const section = html.match(/<section id="faq".*?<\/section>/s)?.[0] ?? "";
    assert.equal(plain(section.match(/<h2\b.*?<\/h2>/s)?.[0] ?? ""), `${messages.title} ${messages.titleRest}`);

    const items = section.split(/(?=<div [^>]*data-item=)/).slice(1);
    assert.deepEqual(items.map((item) => item.match(/data-item="([^"]+)"/)[1]), [...faqKeys]);
    for (const [index, item] of items.entries()) {
      const { question, lead, rest } = messages.items[faqKeys[index]];
      assert.equal(plain(item.match(/<h3\b.*?<\/h3>/s)?.[0] ?? ""), question);
      const paragraphs = [...item.matchAll(/<p\b.*?<\/p>/gs)].map(([p]) => plain(p));
      assert.deepEqual(paragraphs, [lead, rest], question);
      const id = "faq-" + faqKeys[index] + "-answer";
      assert.ok(item.includes(`aria-controls="${id}"`) && item.includes(`id="${id}"`));
      // Solo la primera llega abierta. Sin JavaScript no se oculta ninguna.
      assert.equal(/<div [^>]*data-open=""/.test(item), index === 0);
      assert.doesNotMatch(item, /\shidden[=\s>]/);
    }

    assert.doesNotMatch(section, /data-license|<table\b/);
  });
}

// El relieve, sin navegador ni tarjeta gráfica: rejilla, muelles y figuras.
const view = { width: 884, height: 522, center: 440, half: 332 };
const origin = [-1.33, 0.25];

const run = (surface, seconds, delta = 1 / 60) => {
  let moving = true;
  for (let time = 0; moving && time < seconds; time += delta) moving = surface.step(delta);
  return moving;
};

test("cada figura llega a su forma y se detiene, también a 30 fotogramas", () => {
  for (const key of faqKeys) {
    for (const delta of [1 / 120, 1 / 30]) {
      const surface = new Surface(view);
      const figure = figureOf(key);
      surface.send(figure, 1e6, origin);
      assert.equal(run(surface, 9, delta), false, `${key} no se detiene`);
      if (figure.alive) continue;
      const { count, x, z } = surface.grid;
      for (let i = 0; i < count; i += 7) {
        assert.ok(Math.abs(surface.heights[i] - figure.shape(x[i], z[i], 0)) < 0.01, key);
      }
    }
  }
});

test("el paisaje se agacha hasta caber bajo el texto", () => {
  const top = (room) => {
    const surface = new Surface(view);
    surface.settle(figureOf("projects"), room);
    const { count, places } = surface.grid;
    let highest = 0;
    for (let i = 0; i < count; i++) {
      highest = Math.max(highest, (places[i * 4 + 1] + surface.heights[i] * places[i * 4 + 2]) * surface.bent);
    }
    return highest;
  };
  assert.ok(top(1e6) > 200);
  assert.ok(top(200) < 200);
});

test("las siete preguntas conservan el orden en ambos idiomas", () => {
  const keys = ["projects", "existing", "cost", "time", "privacy", "errors", "support"];
  for (const list of [faqKeys, Object.keys(es.items), Object.keys(en.items)]) assert.deepEqual(list, keys);
});

test("el cronograma avanza por etapas sin fijar plazos", () => {
  const { shape } = figureOf("time");
  assert.ok(shape(-0.8, 0.5, 0) < shape(0, 0.5, 0));
  assert.ok(shape(0, 0.5, 0) < shape(0.8, 0.5, 0));
  for (const lang of [es, en]) assert.doesNotMatch(JSON.stringify(lang.items.time), /\d/);
});

test("el hundimiento de la garantía se corrige y la onda de soporte reacciona", () => {
  const { shape, before } = figureOf("errors");
  assert.ok(before(0, 0.42, 0) < shape(0, 0.42, 0));
  const wave = figureOf("support");
  assert.ok(wave.alive);
  assert.notEqual(wave.shape(0, 0.42, 0), wave.shape(0, 0.42, 1));
});
