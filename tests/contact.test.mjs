import assert from "node:assert/strict";
import { test } from "node:test";
import "./resolve.mjs";
import "./render.mjs";
import { en } from "../lib/contact/en.ts";
import { es } from "../lib/contact/es.ts";
import { projectHref, projectRoutes } from "../lib/projects/routes.ts";
import { CONTACT_EMAIL } from "../lib/site.ts";

const { contactFields, contactHref, contactKinds } = await import("../lib/contact/index.ts");
const { submitContactForm } = await import("../lib/contact/submit.ts");
const { allowed } = await import("../lib/contact/limit.ts");
const { nextOf } = await import("../components/home/contact/form/controls.ts");
const { invalidFields, isValid } = await import("../lib/contact/validate.ts");
const { Impulses } = await import("../components/home/contact/sculpture/impulses.ts");
const { sample } = await import("../components/home/faq/relief/canvas.ts");
const { Mood } = await import("../components/home/contact/sculpture/mood.ts");
const { EYE } = await import("../components/home/faq/relief/figures/stipple.ts");
const { FIBERS, tipOf } = await import("../components/home/contact/sculpture/fabric/arm.ts");
const { PLACES, SKINS } = await import("../components/home/contact/sculpture/fabric/loom.ts");
const { foldsOf } = await import("../components/home/contact/sculpture/fabric/letter.ts");
const { posesOf } = await import("../components/home/contact/sculpture/paper.ts");
const { weave } = await import("../components/home/contact/sculpture/fabric/weave.ts");

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const plain = (html) => html.replace(/<!-- -->|<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const get = async (path) => (await fetch(new URL(path, base))).text();

for (const [lang, messages] of Object.entries({ es, en })) {
  test(`el formulario llega completo y accesible desde el servidor (${lang})`, async () => {
    const html = await get(`/?lang=${lang}`);
    assert.ok(html.indexOf('<section id="contact"') > html.indexOf('<section id="faq"'));
    const section = html.match(/<section id="contact".*?<\/section>/s)?.[0] ?? "";
    assert.equal(plain(section.match(/<h2\b.*?<\/h2>/s)?.[0] ?? ""), `${messages.title} ${messages.titleRest}`);
    assert.ok(plain(section).includes(messages.lead));
    const direct = section.match(/<a [^>]*href="mailto:[^"]+".*?<\/a>/s)?.[0] ?? "";
    assert.ok(direct.includes(`href="mailto:${CONTACT_EMAIL}"`));
    assert.ok(plain(direct).includes(messages.direct));
    assert.ok(plain(direct).includes(CONTACT_EMAIL));
    assert.ok(section.includes(`aria-label="${messages.copy}"`));

    // Primero, quién escribe: tres opciones sin ninguna marcada.
    const all = [...section.matchAll(/<(?:input|textarea)\b[^>]*>/g)].map(([control]) => control);
    const [choices, controls] = [all.slice(0, 3), all.slice(3)];
    assert.deepEqual(choices.map((choice) => choice.match(/ value="([^"]+)"/)[1]), [...contactKinds]);
    for (const choice of choices) assert.ok(/type="radio" name="kind"/.test(choice) && !/ checked/.test(choice), choice);
    const group = section.match(/<div role="radiogroup".*?<\/div>/s)?.[0] ?? "";
    assert.ok(group.includes('aria-labelledby="contact-kind"'));
    assert.ok(plain(group).startsWith(messages.kind + contactKinds.map((kind) => messages.kinds[kind]).join("")));
    // El nombre de la empresa espera, sin foco ni lectura, a que se elija.
    assert.match(section, /<div inert="" [^>]*><div [^>]*><div [^>]*><label for="contact-company"/s);

    // Los que se escriben, en orden y con su etiqueta.
    const written = contactFields.filter((field) => field !== "kind");
    assert.deepEqual(controls.map((control) => control.match(/ name="([^"]+)"/)[1]), [...written, "website"]);
    // El campo trampa no se lee ni recibe el foco.
    assert.match(controls.at(-1), /tabindex="-1"/i);
    assert.match(section, /<div aria-hidden="true"[^>]*><label>Website/);
    for (const [index, field] of written.entries()) {
      const label = plain(section.match(new RegExp(`<label for="contact-${field}".*?</label>`, "s"))?.[0] ?? "");
      assert.equal(label, messages.fields[field].label);
      assert.match(controls[index], / required=""/, field);
    }
    for (const [index, value] of ["name", "organization", "email"].entries()) {
      assert.match(controls[index], new RegExp(`autocomplete="${value}"`, "i"));
    }
    // Sin el guion cargado, lo escrito no puede acabar en la dirección.
    assert.match(section, /<form [^>]*method="dialog"/);
    // Vacío, el mensaje mide un renglón, como los demás campos.
    assert.match(controls[3], /^<textarea [^>]*rows="1"/);
    // Las tres etiquetas reservan el ancho del botón. Solo se lee la que toca.
    const button = section.match(/<button [^>]*data-send="".*?<\/button>/s)?.[0] ?? "";
    for (const label of [messages.sending, messages.retry]) assert.ok(button.includes(`<span aria-hidden="true">${label}</span>`), label);
    assert.ok(button.includes(`<span>${messages.send}</span>`));
    assert.ok(plain(section).includes(messages.privacy));
    assert.ok(section.includes(`href="/privacy?lang=${lang}"`));
  });

  test(`se llega al formulario desde el hero y desde cada artículo (${lang})`, async () => {
    assert.match((await get(`/?lang=${lang}`)).split('<section id="projects"')[0], /<a [^>]*href="#contact"/);
    for (const { slug } of projectRoutes) {
      const footer = (await get(projectHref(slug, lang))).match(/<footer\b.*?<\/footer>/s)?.[0] ?? "";
      assert.ok(footer.includes(`href="${contactHref(lang)}"`), slug);
    }
  });
}

const filled = { kind: "independent", name: "Ana", email: "ana@correo.com", company: "", message: "Una idea" };

test("la validación pide lo necesario y nada más", () => {
  assert.deepEqual(invalidFields(filled), []);
  assert.deepEqual(invalidFields({ kind: "", name: " ", email: "", company: "", message: "\n" }), ["kind", "name", "email", "message"]);
  assert.deepEqual(invalidFields({ ...filled, kind: "otra" }), ["kind"]);
  for (const email of ["a@b.co", "ana.perez+web@sub.empresa.com.do", " ana@correo.com "]) assert.ok(isValid("email", { ...filled, email }), email);
  for (const email of ["ana", "ana@", "@correo.com", "ana@correo", "ana@correo..com", "a b@correo.com"]) assert.ok(!isValid("email", { ...filled, email }), email);
});

test("el nombre de la empresa solo se pide a una empresa", () => {
  assert.deepEqual(invalidFields({ ...filled, kind: "company" }), ["company"]);
  assert.deepEqual(invalidFields({ ...filled, kind: "company", company: "Ejemplo" }), []);
  for (const kind of ["venture", "independent"]) {
    assert.deepEqual(invalidFields({ ...filled, kind }), []);
    assert.equal(nextOf("name", { ...filled, kind }), "email", "Enter pasa de largo");
  }
  assert.equal(nextOf("name", { ...filled, kind: "company" }), "company");
});

test("el envío sale por Resend, y sin clave, con un fallo o con la trampa llena no miente", async (context) => {
  const before = process.env.RESEND_API_KEY;
  const requests = [];
  let ok = true;
  context.mock.method(console, "error", () => {});
  context.mock.method(globalThis, "fetch", async (url, { body }) => { requests.push({ url, ...JSON.parse(body) }); return { ok, status: ok ? 200 : 500 }; });
  try {
    delete process.env.RESEND_API_KEY;
    await assert.rejects(submitContactForm(filled));
    assert.equal(requests.length, 0);

    process.env.RESEND_API_KEY = "prueba";
    await submitContactForm({ ...filled, name: "Ana\nBcc: otra" });
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, "https://api.resend.com/emails");
    assert.deepEqual(requests[0].to, [CONTACT_EMAIL]);
    assert.equal(requests[0].reply_to, filled.email);
    assert.ok(!requests[0].subject.includes("\n"));
    assert.ok(requests[0].text.includes("Independiente") && requests[0].text.includes(filled.message));

    await assert.rejects(submitContactForm({ ...filled, name: "" }));
    await submitContactForm(filled, "robot");
    assert.equal(requests.length, 1, "ni inválido ni con la trampa llena");
    ok = false;
    await assert.rejects(submitContactForm(filled));
  } finally {
    if (before === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = before;
  }
});

test("cada persona tiene un máximo de envíos seguidos, y entre todas hay otro", () => {
  /* Lejos de los envíos de las demás pruebas. */
  const start = Date.now() + 1e9;
  for (let i = 0; i < 5; i++) assert.ok(allowed("a", start + i));
  assert.ok(!allowed("a", start + 10));
  assert.ok(allowed("b", start + 10), "otra persona sí puede");
  assert.ok(allowed("a", start + 11 * 60_000), "pasado el plazo, también");
  const later = start + 60 * 60_000;
  assert.equal(Array.from({ length: 60 }, (_, i) => allowed(`c${i}`, later)).filter(Boolean).length, 40);
});

test("pasado el máximo, el formulario lo dice y no envía", async (context) => {
  const before = process.env.RESEND_API_KEY;
  let requests = 0;
  context.mock.timers.enable({ apis: ["Date"], now: Date.now() + 2e9 });
  context.mock.method(globalThis, "fetch", async () => { requests++; return { ok: true, status: 200 }; });
  globalThis.incoming = { "x-forwarded-for": "203.0.113.7, 10.0.0.1" };
  try {
    process.env.RESEND_API_KEY = "prueba";
    for (let i = 0; i < 5; i++) await submitContactForm(filled);
    await assert.rejects(submitContactForm(filled), { message: "limited" });
    assert.equal(requests, 5);
  } finally {
    delete globalThis.incoming;
    if (before === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = before;
  }
});

test("el lienzo sigue el alto del mensaje aunque el ancho no cambie", () => {
  const canvas = { width: 0, height: 0 };
  const previous = globalThis.window;
  try {
    globalThis.window = { devicePixelRatio: 1 };
    for (const height of [300, 460, 300]) {
      sample(canvas, { width: 800, height, density: 1 }, false);
      assert.deepEqual(canvas, { width: 1600, height: 2 * height });
    }
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});

// La escultura, sin navegador ni tarjeta gráfica: estados, impulsos y tejido.
const signal = (ready = [], stage = "open") => ({
  stage, focus: null, ready, complete: ["name", "email", "message"].every((field) => ready.includes(field)),
});
const settled = (mood, seconds = 6) => {
  let moving = true;
  for (let time = 0; moving && time < seconds; time += 1 / 60) moving = mood.step(1 / 60);
  assert.equal(moving, false, "la escultura no llega al reposo");
  return { ...mood.now };
};

test("la escultura llega al mismo sitio en cualquier orden y la empresa no lo cambia", () => {
  const reach = (...order) => {
    const mood = new Mood(signal());
    order.forEach((_, index) => {
      mood.follow(signal(order.slice(0, index + 1)));
      settled(mood);
    });
    return mood.now;
  };
  const ready = reach("name", "email", "message");
  assert.deepEqual(reach("message", "company", "email", "kind", "name"), ready);
  assert.ok(ready.near < 1 && ready.links < 1, "solo se conecta al enviar");
  assert.deepEqual(reach("company"), settled(new Mood(signal())));
});

test("al enviar se conecta, al fallar vuelve y la marca espera al contacto", () => {
  const all = ["name", "email", "message"];
  const mood = new Mood(signal(all));
  const before = settled(mood);
  mood.follow(signal(all, "sending"));
  assert.equal(settled(mood).near, 1);
  assert.equal(mood.mark, 0);
  mood.follow(signal(all, "failed"));
  assert.deepEqual(settled(mood), before);

  mood.follow(signal(all, "done"));
  while (mood.now.near <= 0.9) {
    assert.equal(mood.mark, 0);
    mood.step(1 / 60);
  }
  settled(mood);
  assert.equal(mood.mark, 1);
  mood.follow(signal([], "open"));
  settled(mood);
  assert.equal(mood.mark, 0);
});

test("el impulso va del botón al estudio, avisa una vez al cruzar el hueco y se apaga", () => {
  const impulses = new Impulses();
  impulses.fit(300);
  impulses.launch("out", 1);
  let met = 0;
  let steps = 0;
  while (impulses.step(1 / 60, () => { met++; })) assert.ok(++steps < 120, "el impulso no termina");
  assert.equal(met, 1);
  assert.ok(impulses.waves.every((value) => value === 0));
});

// Brazos de 300 unidades y un botón que termina en un arco de 23.
const [REACH, CAP] = [300, 23];

test("el tejido es repetible y las mismas fibras forman la marca", () => {
  const { places, skins, count } = weave(1.9, REACH, CAP);
  const again = weave(1.9, REACH, CAP);
  assert.equal(again.count, count);
  assert.deepEqual(again.places, places);
  assert.ok(count > 20_000 && count < 80_000, `${count} granos`);
  assert.ok(places.every(Number.isFinite));

  const marked = { [-1]: 0, 1: 0 };
  let [left, right] = [Infinity, -Infinity];
  for (let i = 0; i < count; i++) {
    const [size, x, side] = [3, 4, 8].map((at) => places[i * PLACES + at]);
    assert.ok(size >= 0 && size <= 1);
    if (!skins[i * SKINS + 7]) continue;
    marked[side]++;
    [left, right] = [Math.min(left, x), Math.max(right, x)];
  }
  // Los dos brazos ponen granos en la marca, y queda centrada.
  assert.ok(marked[-1] > 4000 && marked[1] > 4000, JSON.stringify(marked));
  assert.ok(Math.abs(left + right) < 0.1 * (right - left), `${left} · ${right}`);
});

test("el sobre conserva sus pliegues y se recoge al formar la marca", () => {
  for (const gap of [1.9, 4]) {
    const { places, skins, count } = weave(gap, REACH, CAP);
    const faces = new Set();
    for (let i = 0; i < count; i++) {
      if (places[i * PLACES + 10] < 0) continue;
      const [x, y, z] = places.subarray(i * PLACES, i * PLACES + 3);
      assert.ok(Math.abs(x) <= 86 && Math.abs(y) <= 55);
      // Una normal del bisel puede redondearse a (0, 0, 127) a menos de
      // una diezmilésima del plano. Agrupamos esas alturas por proximidad.
      const [nx, ny, nz] = skins.subarray(i * SKINS, i * SKINS + 3);
      if (nx === 0 && ny === 0 && nz === 127) faces.add(Math.round(z * 1e4) / 1e4);
      assert.equal(skins[i * SKINS + 7], 0);
    }
    assert.equal(faces.size, 3);
    const [base, bottom, flap] = [...faces].sort((a, b) => a - b);
    assert.equal(base, 0);
    assert.ok(bottom >= 1.5 * gap && flap - bottom >= 1.5 * gap);
  }
});

test("la solapa gira sobre su pliegue sin estirarse ni desalinearse al cerrar", () => {
  for (const gap of [1.2, 2.5, 4]) {
    const z = foldsOf(gap)[2].z;
    const at = (pose, y) => [0, 1, 2].map((i) => pose[i + 3] * y + pose[i + 6] * z + pose[i + 9]);
    const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    let previous = Infinity;
    for (const links of [0, 0.42, 0.8, 1]) {
      const base = posesOf({ tie: [0.6, links], body: [300, 0.14] }, z);
      const flap = base.slice(12);
      assert.ok(distance(at(flap, 55), at(base, 55)) < 1e-6);
      assert.ok(Math.abs(distance(at(flap, 55), at(flap, -20)) - 75) < 1e-6);
      const lift = distance(at(flap, -20), at(base, -20));
      assert.ok(lift < previous);
      previous = lift;
    }
    assert.ok(previous < 1e-6);
  }
});

test("un brazo es el reflejo del otro y el hilo llega recto al botón", () => {
  const { places, count } = weave(1.9, REACH, CAP);
  const arms = { [-1]: new Set(), 1: new Set() };
  let [low, high] = [0, 0];
  for (let i = 0; i < count; i++) {
    const [x, y, z, size] = places.subarray(i * PLACES, i * PLACES + 4);
    const [side, , part] = places.subarray(i * PLACES + 8, i * PLACES + 11);
    if (part > 0 || !size) continue;
    arms[side].add([side * x, y, z].map((value) => value.toFixed(3)).join());
    // Junto al botón solo queda el hilo, centrado y dentro de su extremo.
    if (side > 0 && x > REACH - 2) [low, high] = [Math.min(low, y), Math.max(high, y)];
  }
  assert.deepEqual(arms[-1], arms[1]);
  assert.ok(high > 5 && high < CAP && Math.abs(low + high) < 0.5, `${low} · ${high}`);

  // Vistas desde la cámara, las puntas guardan la misma distancia.
  const seen = Array.from({ length: FIBERS }, (_, fiber) => tipOf(fiber)).map(({ x, y, z }) => [x, y].map((value) => value * EYE / (EYE - z)));
  for (const [i, [x, y]] of seen.entries()) {
    assert.ok(Math.abs(x - seen[0][0]) < 1e-9);
    if (i) assert.ok(Math.abs(y - seen[i - 1][1] - (seen[1][1] - seen[0][1])) < 1e-9);
  }
});
