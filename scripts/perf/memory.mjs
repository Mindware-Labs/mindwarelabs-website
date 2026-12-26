/* Una sesión larga: la página entera, muchas veces, usando todo lo que tiene. */

import { setTimeout as wait } from "node:timers/promises";
import { census } from "./census.mjs";
import { jump, prepare, press, rhythm, scroll, type, visit } from "./page.mjs";
import { round } from "./stats.mjs";
import { processes } from "./system.mjs";

/* Cada cifra dice qué es. `heap` son los objetos de JavaScript. `arrays`, los
   datos de sus matrices, que van aparte. `estimated` es una cuenta: lo que la
   página pidió a WebGL más dos búferes por lienzo. `dedicated` es lo que Windows
   atribuye al proceso gráfico entero, con las capas y las texturas del compositor:
   no se puede repartir entre las escenas. */
export async function held({ chrome, gpu }, page) {
  /* Dos pasadas: la primera libera lo que retenía a lo segundo. */
  for (let i = 0; i < 2; i++) await page.send("HeapProfiler.collectGarbage");
  await wait(300);
  const { usedSize, backingStorageSize = 0 } = await page.send("Runtime.getHeapUsage");
  const { nodes, jsEventListeners, documents } = await page.send("Memory.getDOMCounters");
  const { contexts, ...left } = await page.run(() => ({
    ...window.__census(),
    contexts: window.__tally().map(({ of, size, bytes, resources, programs, lost }) => ({ of, size, megabytes: Math.round(bytes / 104857.6) / 10, resources, programs, lost })),
  }));
  const graphics = await gpu.read((await processes(chrome.browser)).gpuId);
  return {
    heap: round(usedSize / 2 ** 20, 2), arrays: round(backingStorageSize / 2 ** 20, 2), nodes, listeners: jsEventListeners, documents, ...left,
    contexts: contexts.filter(({ lost }) => !lost).length, estimated: round(contexts.reduce((sum, { megabytes }) => sum + megabytes, 0)),
    dedicated: graphics && round(graphics.dedicated / 2 ** 20), detail: contexts,
  };
}

const height = (page) => page.run(() => document.documentElement.scrollHeight);
const bottom = (page) => page.run(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));

/* Una vuelta: el cerebro, el muro, las siete preguntas despacio y deprisa, el
   formulario con su confirmación, el pie, un paso directo, otro tamaño de ventana,
   el teléfono girado y la pestaña oculta. */
async function lap(page) {
  const { width, height: tall, touch } = page.size;
  if (!touch) for (let i = 0; i < 8; i++) { await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: width * (0.6 + 0.03 * i), y: tall * (0.4 + 0.02 * i) }); await wait(40); }
  await jump(page, "#projects");
  await wait(500);
  for (let i = 0; i < 5; i++) { await page.run(() => scrollBy({ top: innerHeight * 0.6, behavior: "instant" })); await wait(350); }
  await jump(page, "#faq");
  await wait(700);
  const names = await page.run(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
  for (const name of names) { await press(page, `[data-item=${name}] [data-question]`); await wait(700); }
  for (let i = 0; i < names.length; i++) { await press(page, `[data-item=${names[(i * 3 + 1) % names.length]}] [data-question]`); await wait(120); }
  await wait(900);
  await jump(page, "#contact");
  await wait(900);
  await page.run(() => document.querySelector("#contact [name=kind][value=independent]").click());
  for (const [field, text] of [["name", "Prueba"], ["email", "prueba@example.com"], ["message", "Hola"]]) {
    await page.run((id) => document.getElementById(`contact-${id}`).focus({ preventScroll: true }), field);
    await type(page, text, 10);
  }
  await press(page, "[data-send]");
  await wait(3000);
  await page.run(() => document.querySelector("[data-perch]").parentElement.querySelector("button").click());
  await wait(1000);
  await bottom(page);
  await wait(1200);
  await press(page, 'footer nav a[href$="#faq"]');
  await wait(900);
  const [across, down] = touch ? [tall, width] : [Math.round(width * 0.9), tall];
  await page.send("Emulation.setDeviceMetricsOverride", { width: across, height: down, deviceScaleFactor: page.size.density, mobile: touch });
  await wait(700);
  await page.send("Emulation.setDeviceMetricsOverride", { width, height: tall, deviceScaleFactor: page.size.density, mobile: touch });
  await wait(300);
  await page.away(400);
  await jump(page, "body");
  await wait(1200);
}

export async function memory(setup) {
  const { chrome, url, options, laps } = setup;
  const page = await chrome.open();
  await prepare(page, { ...options, meter: true, before: census });
  await visit(page, url, 4);
  const out = { start: await held(setup, page) };
  for (let turn = 1; turn <= laps; turn++) {
    await lap(page);
    out[`lap${turn}`] = await held(setup, page);
  }
  /* Con todo usado, ¿sigue yendo igual de fluida? */
  const long = await height(page) - page.size.height;
  out.after = await rhythm(page, chrome.browser, () => scroll(page, long, 1600));
  await page.close();
  return out;
}
