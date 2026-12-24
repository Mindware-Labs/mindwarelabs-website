import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve.mjs";
import { en } from "../lib/faq/en.ts";
import { es } from "../lib/faq/es.ts";
import { faqKeys } from "../lib/faq/types.ts";

const { figureOf } = await import("../components/home/faq/relief/shapes.ts");
const { Illustration } = await import("../components/home/faq/relief/illustration.ts");
const { Surface } = await import("../components/home/faq/relief/surface.ts");
const { hornOf } = await import("../components/home/faq/bridge/horn.ts");
const { Pull } = await import("../components/home/faq/bridge/pull.ts");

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

const positions = (pen) => pen.data.slice(0, pen.count * 8);

test("las siete escenas terminan como en movimiento reducido y caben bajo cada respuesta", () => {
  for (const canvas of [view, { width: 320, height: 176, center: 160, half: 140 }]) {
    const room = canvas.height * 0.78;
    for (const key of faqKeys) {
      const pen = new Illustration(canvas);
      pen.show(key, false);
      for (let frame = 0; frame < 135; frame++) {
        const moving = pen.step(1 / 30, room);
        assert.ok(pen.count * 8 <= pen.data.length, key);
        if (frame === 134) assert.equal(moving, false);
        if (frame % 7) continue;
        for (let at = 0; at < pen.count * 8; at += 8) {
          const x = pen.data[at], y = pen.data[at + 1];
          assert.ok(x >= 0 && x <= canvas.width && y >= 0 && y < room, key);
        }
      }
      assert.ok(pen.count > 100, key);
      const final = positions(pen);
      pen.show(key, true);
      assert.equal(pen.step(0, room), false);
      assert.deepEqual(positions(pen), final, key);
    }
  }
});

test("el puntero atrae los puntos y una nueva pregunta interrumpe la animación anterior", () => {
  const pen = new Illustration(view);
  pen.show("support", true);
  pen.step(0, 400);
  const idle = positions(pen);
  pen.touch(idle[0], idle[1]);
  assert.ok(pen.step(0.1, 400));
  assert.notDeepEqual(positions(pen), idle);
  assert.equal(pen.step(0.5, 400), false);
  assert.deepEqual(positions(pen), idle);
  pen.leave();
  assert.equal(pen.step(0.3, 400), false);
  assert.equal(pen.count, 0);
  pen.show("privacy", false);
  assert.ok(pen.step(1, 400));
  pen.show("errors", true);
  assert.equal(pen.step(0, 400), false);
  assert.notDeepEqual(positions(pen), idle);
});

test("la bocina sale tangente a la fibra y se afila hasta caber en el hilo", () => {
  for (const radius of [20, 46]) {
    const { grains, length, fade } = hornOf(radius);
    assert.ok(0 < fade && fade < length);
    let widest = 0;
    for (let at = 0; at < grains.length; at += 5) {
      const [away, up, size, tone] = grains.slice(at, at + 4);
      assert.ok(away >= 0 && away <= length && Math.abs(up) <= radius + 0.01);
      assert.ok(size > 0.3 && size < 1.4 && tone >= 0 && tone <= 1);
      if (away > length * 0.9) assert.ok(Math.abs(up) < 2);
      if (away < radius * 0.02) widest = Math.max(widest, Math.abs(up));
    }
    assert.ok(widest > radius * 0.9);
  }
});

test("la fibra llega a la pregunta, cambia de idea sin saltos y vuelve a su sitio", () => {
  const rest = { near: false, out: false, shots: 0, wait: 0 };
  const open = { ...rest, out: true, shots: 1 };
  for (const delta of [1 / 120, 1 / 30]) {
    const pull = new Pull();
    const settles = (orders) => {
      let time = 0;
      while (pull.step(orders, delta)) assert.ok((time += delta) < 2.5);
    };
    settles({ ...rest, near: true });
    assert.ok(pull.stretch > 0 && pull.stretch < 0.3 && pull.reach === 0);
    settles(open);
    assert.deepEqual([pull.stretch, pull.reach, pull.drop, pull.glow], [1, 1, 1, 1]);

    const steps = [[{ ...rest, shots: 1 }, 0.08], [{ ...open, shots: 2 }, 0.1], [{ ...rest, shots: 2 }, 0.05]];
    for (const [orders, span] of steps) {
      for (let time = 0; time < span; time += delta) {
        const before = pull.stretch;
        pull.step(orders, delta);
        assert.ok(Math.abs(pull.stretch - before) < 14 * delta);
      }
    }
    settles({ ...rest, shots: 2 });
    assert.ok(pull.idle);
  }
});
