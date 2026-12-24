import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve.mjs";
import { en } from "../lib/faq/en.ts";
import { es } from "../lib/faq/es.ts";
import { faqKeys } from "../lib/faq/types.ts";

const { figureOf } = await import("../components/home/faq/relief/shapes.ts");
const { Illustration } = await import("../components/home/faq/relief/illustration.ts");
const { Surface } = await import("../components/home/faq/relief/surface.ts");
const { Rim } = await import("../components/home/faq/relief/figures/face.ts");
const { cut, gear, moved, plate, scaled, shield } = await import("../components/home/faq/relief/figures/outline.ts");
const { support } = await import("../components/home/faq/relief/figures/care.ts");
const { STRIDE } = await import("../components/home/faq/relief/figures/cloud.ts");
const { HALF } = await import("../components/home/faq/relief/figures/sheet.ts");
const { VERTEX } = await import("../components/home/faq/relief/figures/shell.ts");
const { Workshop } = await import("../components/home/faq/relief/figures/solids.ts");
const { EYE, Stipple } = await import("../components/home/faq/relief/figures/stipple.ts");
const { walk } = await import("../components/home/faq/relief/figures/walk.ts");
const { Studio } = await import("../components/home/faq/relief/studio.ts");
const { lookOf } = await import("../components/home/faq/bridge/fiber.ts");
const { bendOf, frameOf } = await import("../components/home/faq/bridge/frame.ts");
const { gridOf } = await import("../components/home/faq/bridge/grid.ts");
const { hornOf, ringAt } = await import("../components/home/faq/bridge/horn.ts");
const { Pull } = await import("../components/home/faq/bridge/pull.ts");
const { drawDot, drawThread } = await import("../components/home/faq/bridge/thread.ts");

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
      const { before, question, lead, rest } = messages.items[faqKeys[index]];
      assert.equal(plain(item.match(/<h3\b.*?<\/h3>/s)?.[0] ?? ""), [before, question].filter(Boolean).join(" "));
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
const view = { width: 884, height: 522, center: 440, half: 332, density: 1 };
const phone = { width: 320, height: 176, center: 160, half: 140, density: 3 };
const origin = [-1.33, 0.25];

const run = (surface, seconds, delta = 1 / 60) => {
  let moving = true;
  for (let time = 0; moving && time < seconds; time += delta) moving = surface.step(delta);
  return moving;
};

test("cada figura llega a su forma y se detiene, también a 30 fotogramas", () => {
  for (const key of faqKeys) {
    for (const delta of [1 / 120, 1 / 30]) {
      const surface = new Surface(phone);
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

// Las figuras las dibuja la tarjeta gráfica. Aquí se repite su proyección.
const placed = ({ cloud, turn, place }, at) => {
  const [a, b, c] = [cloud[at], cloud[at + 1], cloud[at + 2]];
  return [0, 1, 2].map((i) => place[i] + (turn[i] * a + turn[3 + i] * b + turn[6 + i] * c) * place[3]);
};
const drawn = (scene) => {
  const [center, up, scale] = scene.frame.camera;
  return scene.pen.strokes.flatMap((stroke) => Array.from({ length: stroke.cloud.length / STRIDE }, (_, i) => {
    const [x, y, z] = placed(stroke, i * STRIDE);
    const near = scale * EYE / (EYE - z);
    return [center + x * near, up + y * near];
  }));
};
const strokes = (scene) => structuredClone(scene.pen.strokes.map(({ turn, place, look }) => ({ turn, place, look })));

test("las siete escenas terminan como en movimiento reducido y caben bajo cada respuesta", () => {
  for (const canvas of [view, phone]) {
    const room = canvas.height * 0.78;
    for (const key of faqKeys) {
      const scene = new Illustration(canvas);
      scene.show(key, false, room);
      for (let frame = 0; frame < 135; frame++) {
        const moving = scene.step(1 / 30, room);
        if (frame === 134) assert.equal(moving, false);
        if (frame % 9) continue;
        for (const [x, y] of drawn(scene)) assert.ok(x >= 0 && x <= canvas.width && y >= 0 && y < room, key);
      }
      assert.equal(scene.phase, 1);
      assert.ok(drawn(scene).length > 3000, key);
      const final = strokes(scene);
      scene.show(key, true, room);
      assert.equal(scene.step(0, room), false);
      assert.deepEqual(strokes(scene), final, key);
    }
  }
});

test("la figura mira al puntero, vuelve a su sitio y se interrumpe sin saltos", () => {
  const scene = new Illustration(view);
  const settles = () => {
    let time = 0;
    while (scene.step(1 / 60, 400)) assert.ok((time += 1 / 60) < 3);
  };
  scene.show("support", true, 400);
  scene.step(0, 400);
  const idle = strokes(scene);
  scene.touch(300, 300);
  assert.ok(scene.step(0.1, 400));
  assert.ok(scene.frame.lens[2] > 0.2);
  assert.notDeepEqual(strokes(scene), idle);
  settles();
  assert.equal(scene.frame.lens[2], 0);
  assert.deepEqual(strokes(scene), idle);

  // Al irse a medio formar, retrocede desde donde esté.
  scene.show("cost", false, 400);
  while (scene.phase < 0.4) scene.step(1 / 60, 400);
  const reached = scene.phase;
  scene.leave();
  scene.step(1 / 60, 400);
  assert.ok(scene.phase < reached && reached - scene.phase < 0.06);
  settles();
  assert.deepEqual(scene.pen.strokes, []);
  scene.show("errors", true, 400);
  assert.equal(scene.step(0, 400), false);
  assert.ok(scene.pen.strokes.length);
});

test("los cuerpos se preparan de uno en uno y solo una vez por medida", () => {
  const studio = new Studio();
  assert.equal(studio.ahead(), false);
  studio.fit(view, 400);
  let parts = 0;
  while (studio.ahead()) assert.ok(++parts < 200);
  assert.ok(parts > 30);
  const known = studio.sceneOf("privacy");
  studio.fit(view, 404);
  assert.equal(studio.sceneOf("privacy"), known);
  studio.fit(view, 300);
  assert.notEqual(studio.sceneOf("privacy"), known);
});

// Distancia de cada grano a su vecino más próximo, en separaciones.
const spacing = (cloud, gap) => {
  const spots = Array.from({ length: cloud.length / STRIDE }, (_, i) => cloud.subarray(i * STRIDE, i * STRIDE + 3));
  const cells = new Map();
  const cellOf = (spot, dx = 0, dy = 0, dz = 0) => [spot[0], spot[1], spot[2]].map((side, i) => Math.floor(side / gap / 1.5) + [dx, dy, dz][i]).join();
  for (const spot of spots) cells.set(cellOf(spot), [...(cells.get(cellOf(spot)) ?? []), spot]);
  return spots.map((spot) => {
    let least = Infinity;
    for (let i = 0; i < 27; i++) {
      for (const other of cells.get(cellOf(spot, i % 3 - 1, Math.floor(i / 3) % 3 - 1, Math.floor(i / 9) - 1)) ?? []) {
        if (other !== spot) least = Math.min(least, Math.hypot(other[0] - spot[0], other[1] - spot[1], other[2] - spot[2]));
      }
    }
    return least / gap;
  }).sort((a, b) => a - b);
};

test("los granos cubren cada cuerpo a la misma distancia, también en las esquinas", () => {
  for (const gap of [0.7, 1, 1.4]) {
    const make = new Workshop(gap);
    const bodies = [
      make.slab([plate(60, 40, 5)], 6, 3), make.slab([gear(9, 23, 32)], 8, 1.6), make.ball(8),
      make.tube([[-18, 0], [-5, -13], [19, 14]], 3.8), make.tube([[-9, 7], [0, 0], [-9, -7]], 1.8),
    ];
    for (const [index, { cloud }] of bodies.entries()) {
      const apart = spacing(cloud, gap);
      assert.ok(apart[Math.floor(apart.length * 0.05)] > 0.45, `cuerpo ${index}: granos amontonados`);
      assert.ok(apart[apart.length - 1] < 1.35, `cuerpo ${index}: un grano suelto`);
    }
  }
});

const inside = (ring, x, y) => ring.reduce((odd, [ax, ay], i) => {
  const [bx, by] = ring[(i + 1) % ring.length];
  return ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !odd : odd;
}, false);

test("ningún grano se sale de la silueta y los contornos llevan los suyos más juntos", () => {
  const ring = gear(14, 38, 47);
  const { cloud } = new Workshop(1).slab([ring], 10, 1.6);
  const wider = ring.map(([x, y]) => [x * 1.004, y * 1.004]);
  let edge = 0;
  for (let at = 0; at < cloud.length; at += STRIDE) {
    if (cloud[at + 7] < 1) edge++;
    else if (cloud[at + 6] > 0.9) assert.ok(inside(wider, cloud[at], cloud[at + 1]));
  }
  const around = ring.reduce((sum, [x, y], i) => sum + Math.hypot(ring.at(i - 1)[0] - x, ring.at(i - 1)[1] - y), 0);
  assert.ok(edge > 2 * around / 0.8 && edge < 2 * around / 0.6);
});

const spots = (list, size) => Array.from({ length: list.length / size }, (_, i) => list.subarray(i * size, i * size + 3));
const box = (points) => [0, 1, 2].flatMap((axis) => [Math.min, Math.max].map((most) => points.reduce((far, point) => most(far, point[axis]), points[0][axis])));

test("la cara de un marco respeta el área de cada abertura, aunque esté descentrada", () => {
  const outer = plate(132, 92, 8);
  const screen = cut(moved(plate(124.4, 72.6, 5), 0, -6));
  const slot = cut(moved(plate(62, 5.6, 2.7), 7, 38));
  const area = (ring) => ring.reduce((sum, [x, y], i) => {
    const [a, b] = ring.at(i - 1);
    return sum + (a * y - b * x) / 2;
  }, 0);
  for (const rings of [[outer, screen], [outer, screen, slot]]) {
    const { faces } = new Workshop(1).slab(rings, 8, 0).solid;
    const points = spots(faces, VERTEX);
    let top = 0;
    for (let i = 0; i < points.length; i += 3) {
      const triangle = points.slice(i, i + 3);
      if (triangle.every(([, , z]) => z === 0)) top += Math.abs(area(triangle));
    }
    assert.ok(Math.abs(top - rings.reduce((sum, ring) => sum + area(ring), 0)) < 0.01);
  }
});

test("la superficie ocupa el mismo sitio que los granos a los que releva", () => {
  const make = new Workshop(0.8);
  const outline = shield(98, 116);
  const whole = make.slab([outline, cut(scaled(outline, 0.85))], 12, 3.4);
  const bodies = [
    whole, make.half(whole, -1), make.half(whole, 1), make.slab([scaled(outline, 0.87)], 5, 20), make.ball(8),
    make.tube([[-18, 0], [-5, -13], [19, 14]], 3.8), make.drum([plate(60, 40, 5)], 10, 1.2),
  ];
  for (const [index, { cloud, solid: { faces } }] of bodies.entries()) {
    assert.ok(faces.length && faces.length % (3 * VERTEX) === 0 && faces.every(Number.isFinite), `cuerpo ${index}`);
    const [grains, surface] = [box(spots(cloud, STRIDE)), box(spots(faces, VERTEX))];
    grains.forEach((side, i) => assert.ok(Math.abs(side - surface[i]) < 1.2, `cuerpo ${index}: ${side} y ${surface[i]}`));
  }
  /* El corte del escudo es recto: nada pasa al otro lado. */
  for (const [index, side] of [[1, -1], [2, 1]]) assert.ok(spots(bodies[index].solid.faces, VERTEX).every(([x]) => x * side > -1e-4));
});

test("ninguna figura se sale de la hoja en la que se dibuja, ni al seguir al puntero", () => {
  const room = view.height * 0.78;
  for (const key of faqKeys) {
    const scene = new Illustration(view);
    scene.show(key, false, room);
    for (let frame = 0; frame < 180; frame++) {
      if (frame > 45) scene.touch(frame % 40 < 20 ? 0 : view.width, frame % 80 < 40 ? 0 : view.height);
      scene.step(1 / 30, room);
      if (frame % 6) continue;
      for (const { solid: { faces }, turn, place } of scene.pen.strokes) {
        for (let at = 0; at < faces.length; at += 3 * VERTEX) {
          const [x, y, z] = placed({ cloud: faces, turn, place }, at);
          const near = EYE / (EYE - z);
          assert.ok(Math.abs(x * near) < HALF[0] && Math.abs(y * near) < HALF[1], key);
        }
      }
    }
  }
});

test("los dientes de los engranajes no se atraviesan mientras giran", () => {
  const draw = support.build(new Workshop(1.6));
  const pen = new Stipple();
  for (let t = 0; t <= 3.3; t += 0.15) {
    pen.begin({ yaw: 0, pitch: 0 });
    draw(pen, t);
    const [driver, , driven] = pen.strokes;
    const teeth = gear(14, 38, 47);
    let crossed = 0;
    for (let at = 0; at < driven.cloud.length; at += STRIDE) {
      const spot = placed(driven, at);
      const [x, y] = [spot[0] - driver.place[0], spot[1] - driver.place[1]];
      const [cos, sin] = driver.turn;
      if (inside(teeth, (x * cos + y * sin) * 1.02, (y * cos - x * sin) * 1.02)) crossed++;
    }
    assert.equal(crossed, 0, `a los ${t.toFixed(2)} s`);
  }
});

test("el horizonte queda a la misma altura en las siete respuestas", () => {
  const bent = faqKeys.map((key) => {
    const surface = new Surface(view);
    surface.settle(figureOf(key), 380);
    return surface.bent;
  });
  assert.equal(new Set(bent).size, 1);
});

test("los granos de la figura salen del paisaje y vuelven a él", () => {
  const surface = new Surface(view);
  surface.settle(figureOf("projects"), 380);
  surface.send(figureOf("privacy"), 380, origin);
  run(surface, 0.4);
  const { heights, columns, rows } = surface.illustration.floors;
  assert.equal(heights.length, columns * rows);
  assert.ok(heights.every((height) => height > 0 && height < 380));
});

test("cada grano encuentra su borde más próximo sin mirarlos todos", () => {
  const edges = walk(gear(14, 38, 47), 1.6, true);
  const rim = new Rim(edges, 3);
  for (let x = -50; x <= 50; x += 1.7) {
    for (let y = -50; y <= 50; y += 1.9) {
      const least = Math.min(...edges.map((edge) => Math.hypot(edge.x - x, edge.y - y)));
      assert.equal(Boolean(rim.near(x, y)), least < 3);
      if (least < 3) assert.ok(Math.abs(rim.away - least) < 1e-9);
    }
  }
});

test("la bocina sale tangente a la fibra y se afila hasta caber en el hilo", () => {
  for (const radius of [20, 46]) {
    const horn = hornOf(radius);
    const { rings, length, lip } = horn;
    assert.ok(rings[0].away === 0 && rings[0].ring === lip && lip > radius);
    for (const [index, { away, ring, tilt }] of rings.entries()) {
      if (index) assert.ok(away > rings[index - 1].away && ring < rings[index - 1].ring);
      assert.ok(tilt > 0 && tilt <= 1);
      // Junto a la fibra apenas se separa de ella y al final ya es el hilo.
      if (ring > lip * 0.9) assert.ok(away < radius * 0.02);
      if (away > length * 0.8) assert.ok(ring < 1);
    }
    assert.equal(ringAt(horn, length), null);
    assert.ok(Math.abs(ringAt(horn, rings[20].away).ring - rings[20].ring) < 1e-9);
  }
});

test("un solo trazo une el punto con la fibra, también en una pregunta larga", () => {
  const height = 740;
  const look = lookOf(height, 1);
  for (const run of [60, 215, 420]) {
    const pull = new Pull();
    pull.settle({ near: false, out: true, shots: 1, wait: 0 });
    const frame = frameOf({ run, top: 300.5, dot: 1.76, foot: height }, hornOf(44), pull);
    const strokes = [];
    drawThread({ stroke: (nodes) => strokes.push(nodes) }, frame, bendOf([frame]), look, gridOf(1));
    assert.equal(strokes.length, 1);
    const [nodes] = strokes;
    const last = nodes.at(-1);
    // Nace en el centro del punto, claro y de un píxel, y gana tinta al cruzar.
    assert.ok(Math.abs(last.x + run) < 1e-6 && Math.abs(last.y - 300.5) < 0.01 && last.half === 0.5);
    assert.ok(last.tone > 0.99 && nodes.some(({ tone }) => tone < 0.3));
    const dots = [];
    drawDot({ grain: (node) => dots.push(node) }, frame, bendOf([frame]));
    assert.deepEqual(dots.map(({ x, y, half }) => [x, y, half]), [[-run, 300.5, 1.76]]);
    for (const [index, { x, alpha }] of nodes.entries()) {
      assert.ok(alpha > 0.99, `se corta a ${x} px de la fibra`);
      if (index) assert.ok(x < nodes[index - 1].x && nodes[index - 1].x - x < 8);
    }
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
