/* Lo que se mide. Cada prueba abre su propia pestaña, con la caché vacía. */

import { setTimeout as wait } from "node:timers/promises";
import { jump, prepare, press, rhythm, scroll, type, visit } from "./page.mjs";
import { metrics, round, spent } from "./system.mjs";

const bottom = (page) => page.run(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const middle = (runs) => Object.fromEntries(Object.keys(runs[0]).map((key) => [key, typeof runs[0][key] === "number" ? round(median(runs.map((run) => run[key])), 4) : runs[0][key]]));

/* Carga: valores medianos de varias visitas con la caché vacía o llena. */
export async function load({ chrome, url, options, runs = 5, warm = false }) {
  const all = [];
  for (let run = 0; run < runs; run++) {
    const page = await chrome.open();
    await prepare(page, options);
    if (warm) await visit(page, url, 3);
    const files = new Map();
    page.on("Network.responseReceived", ({ requestId, response, type: kind }) => files.set(requestId, { url: response.url, kind, bytes: 0 }));
    page.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { if (files.has(requestId)) files.get(requestId).bytes = encodedDataLength; });
    await visit(page, url, options.network ? 9 : 5);
    const now = await metrics(page);
    const { lcp, lcpOf, cls, long, fcp, ttfb, loadEnd } = await page.run(() => {
      const [navigation] = performance.getEntriesByType("navigation");
      const { lcp: largest, lcpOf: element, cls: shift, long: tasks } = window.__perf;
      return { lcp: largest, lcpOf: element, cls: shift, long: tasks, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime, ttfb: navigation.responseStart, loadEnd: navigation.loadEventEnd };
    });
    const list = [...files.values()];
    const weigh = (test) => list.filter(test).reduce((sum, { bytes }) => sum + bytes, 0);
    all.push({
      ttfb, fcp, lcp, lcpOf, cls, loadEnd,
      /* El bloqueo total entre la primera pintura y cinco segundos después. */
      tbt: long.filter(({ at }) => at > fcp).reduce((sum, { ms }) => sum + Math.max(0, ms - 50), 0),
      longest: Math.max(0, ...long.map(({ ms }) => ms)), tasks: long.length,
      script: 1000 * now.ScriptDuration, layout: 1000 * now.LayoutDuration, styles: 1000 * now.RecalcStyleDuration, main: 1000 * now.TaskDuration,
      heap: now.JSHeapUsedSize / 2 ** 20,
      requests: list.length, total: weigh(() => true), js: weigh(({ kind }) => kind === "Script"), css: weigh(({ kind }) => kind === "Stylesheet"),
      images: weigh(({ kind }) => kind === "Image"), fonts: weigh(({ kind }) => kind === "Font"), html: weigh(({ kind }) => kind === "Document"),
    });
    if (run === runs - 1) all[run].files = list.map((file) => ({ ...file, url: file.url.replace(/^https?:\/\/[^/]+/, "") })).sort((a, b) => b.bytes - a.bytes);
    await page.close();
  }
  return { ...middle(all), files: all.at(-1).files };
}

/* Primera visita: un Chrome nuevo cada vez, sin sombreadores guardados. Es el
   caso más lento y el que mide Lighthouse. */
export async function first({ open, runs = 3, ...setup }) {
  const all = [];
  for (let run = 0; run < runs; run++) {
    const chrome = await open();
    all.push(await load({ ...setup, chrome, runs: 1 }));
    await chrome.close();
  }
  return middle(all);
}

/* Reposo: qué se gasta en cada sección sin tocar nada. */
export async function rest({ chrome, gpu, url, options }) {
  const page = await chrome.open();
  await prepare(page, { ...options, meter: true });
  await visit(page, url, 6);
  const tools = { browser: chrome.browser, page, gpu };
  const out = { top: await spent(tools, 4) };
  for (const [name, go] of [["projects", () => jump(page, "#projects")], ["faq", () => jump(page, "#faq")], ["contact", () => jump(page, "#contact")], ["footer", () => bottom(page)], ["back", () => jump(page, "body")]]) {
    await go();
    await wait(6000);
    out[name] = await spent(tools, 4);
  }
  await page.close();
  return out;
}

/* Desplazamiento de arriba abajo y vuelta, varias veces. */
export async function travel({ chrome, url, options, runs = 2, speed = 1600 }) {
  const page = await chrome.open();
  await prepare(page, options);
  await visit(page, url, 5);
  const height = await page.run(() => document.documentElement.scrollHeight - innerHeight);
  const out = { height };
  for (let run = 0; run < runs; run++) {
    for (const [way, distance] of [["down", height], ["up", -height]]) {
      let cost;
      const beat = await rhythm(page, async () => { cost = await spent({ browser: chrome.browser, page, gpu: { read: async () => null } }, 0, () => scroll(page, distance, speed)); });
      out[`${way}${run + 1}`] = { ...beat, main: cost.main, script: cost.script, styles: cost.styles, layouts: cost.layouts };
      await wait(1200);
    }
  }
  out.cls = await page.run(() => window.__perf.cls);
  await page.close();
  return out;
}

/* Solo las pulsaciones hechas desde ese momento: Chrome anota tarde algunas
   teclas anteriores, aunque ya se vean en pantalla. */
const now = (page) => page.run(() => performance.now());
const eventsOf = (page, from = 0) => page.run((start) => {
  const list = window.__perf.events.splice(0).filter(({ at }) => at >= start);
  return { slowest: Math.max(0, ...list.map(({ ms }) => ms)), work: Math.max(0, ...list.map(({ work }) => work)) };
}, from);

/* Las siete preguntas: primera visita, segunda vuelta y cambios seguidos. */
export async function faq({ chrome, url, options }) {
  const page = await chrome.open();
  await prepare(page, options);
  await visit(page, url, 4);
  const arriving = await rhythm(page, async () => { await jump(page, "#faq"); await wait(3000); });
  /* Lo que se prepara por adelantado, sin que nadie toque nada. */
  const ahead = await rhythm(page, () => wait(5000));
  const names = await page.run(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
  const open = (name) => press(page, `[data-item=${name}] [data-question]`);
  const out = { arriving, ahead };
  for (const round_ of ["first", "second"]) {
    out[round_] = await rhythm(page, async () => { for (const name of names.slice(1).concat(names[0])) { await open(name); await wait(1700); } });
    Object.assign(out[round_], { events: await eventsOf(page) });
  }
  out.quick = await rhythm(page, async () => { for (let i = 0; i < 14; i++) { await open(names[(i * 3 + 1) % 7]); await wait(160); } await wait(2500); });
  out.quick.events = await eventsOf(page);
  await page.close();
  return out;
}

/* El formulario entero: escribir, enviar, confirmar y volver. */
export async function contact({ chrome, url, options }) {
  const page = await chrome.open();
  await prepare(page, options);
  await visit(page, url, 3);
  const arriving = await rhythm(page, async () => { await jump(page, "#contact"); await wait(3000); });
  const typing = await rhythm(page, async () => {
    for (const [field, text] of [["name", "Prueba"], ["email", "prueba@example.com"], ["company", "Ejemplo"], ["message", "Un mensaje de prueba con varias palabras para medir."]]) {
      await page.run((id) => document.getElementById(`contact-${id}`).focus({ preventScroll: true }), field);
      await type(page, text);
    }
  });
  typing.events = await eventsOf(page);
  const pressed = await now(page);
  const sending = await rhythm(page, async () => { await press(page, "[data-send]"); await wait(3800); });
  sending.events = await eventsOf(page, pressed);
  const stage = await page.run(() => document.querySelector("[data-stage]").dataset.stage);
  await page.close();
  return { arriving, typing, sending, stage };
}
