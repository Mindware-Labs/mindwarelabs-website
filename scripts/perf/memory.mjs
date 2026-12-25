/* Memoria tras recorrer la página entera varias veces. */

import { setTimeout as wait } from "node:timers/promises";
import { jump, prepare, press, type, visit } from "./page.mjs";
import { processes, round } from "./system.mjs";

async function held({ chrome, gpu }, page) {
  /* Dos pasadas: la primera libera lo que retenía a lo segundo. */
  for (let i = 0; i < 2; i++) await page.send("HeapProfiler.collectGarbage");
  await wait(300);
  const { usedSize } = await page.send("Runtime.getHeapUsage");
  const { nodes, jsEventListeners, documents } = await page.send("Memory.getDOMCounters");
  const { arrays, contexts } = await page.run(() => ({
    arrays: performance.memory?.usedJSHeapSize ?? 0,
    contexts: window.__tally().map(({ of, size, bytes, resources, programs, lost }) => ({ of, size, megabytes: Math.round(bytes / 104857.6) / 10, resources, programs, lost })),
  }));
  const { gpuId } = await processes(chrome.browser);
  const graphics = await gpu.read(gpuId);
  return {
    heap: round(usedSize / 2 ** 20, 2), withArrays: round(arrays / 2 ** 20, 2), nodes, listeners: jsEventListeners, documents,
    contexts: contexts.filter(({ lost }) => !lost).length, estimated: round(contexts.reduce((sum, { megabytes }) => sum + megabytes, 0)),
    dedicated: graphics && round(graphics.dedicated / 2 ** 20), detail: contexts,
  };
}

async function round_(page, full) {
  for (const stop of ["#projects", "#faq"]) { await jump(page, stop); await wait(900); }
  const names = await page.run(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
  for (const name of names.slice(1).concat(names[0])) { await press(page, `[data-item=${name}] [data-question]`); await wait(full ? 1300 : 350); }
  await jump(page, "#contact");
  await wait(1200);
  for (const [field, text] of [["name", "Prueba"], ["email", "prueba@example.com"], ["message", "Hola"]]) {
    await page.run((id) => document.getElementById(`contact-${id}`).focus({ preventScroll: true }), field);
    await type(page, text, 10);
  }
  await press(page, "[data-send]");
  await wait(3200);
  await page.run(() => document.querySelector("[data-perch]")?.parentElement.querySelector("button")?.click());
  await wait(1200);
  await page.run(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await wait(1200);
  await jump(page, "body");
  await wait(900);
}

export async function memory(setup) {
  const { chrome, url, options, runs = 4 } = setup;
  const page = await chrome.open();
  await prepare(page, { ...options, meter: true });
  await visit(page, url, 5);
  const out = { start: await held(setup, page) };
  for (let run = 1; run <= runs; run++) {
    await round_(page, run === 1);
    out[`round${run}`] = await held(setup, page);
  }
  await page.close();
  return out;
}
