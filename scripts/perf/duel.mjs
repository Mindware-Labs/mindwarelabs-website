/* node scripts/perf/duel.mjs <pruebas> <salida.json> [--a http://localhost:3100]
     [--b http://localhost:4321] [--runs 5] y las opciones de `measure.mjs`:
     --device, --cpu, --network, --settle, --path, --laps.

   Mide dos versiones por turnos: A, B, B, A… Cada repetición estrena un Chrome, así
   que nadie aprovecha los programas gráficos ni la caché del otro, y lo que cambie
   en el equipo durante la medición afecta a los dos por igual. Guarda la mediana, el
   mínimo, el máximo y todos los valores. */

import { mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "./chrome.mjs";
import { load } from "./load.mjs";
import { memory } from "./memory.mjs";
import { pace } from "./page.mjs";
import * as scenarios from "./scenarios.mjs";
import { middle, round } from "./stats.mjs";
import { gpuMeter } from "./system.mjs";
import { tour } from "./tour.mjs";

const option = (fallback) => ({ type: "string", default: fallback });
const { values, positionals: [list, file] } = parseArgs({
  allowPositionals: true,
  options: {
    a: option("http://localhost:3100"), b: option("http://localhost:4321"), runs: option("5"), device: option("desktop"),
    cpu: option("1"), path: option("/?lang=es"), laps: option("4"), network: { type: "string" }, settle: { type: "string" },
  },
});
const tasks = { ...scenarios, load, memory, tour, warm: (setup) => load({ ...setup, warm: true }) };
const options = { device: values.device, cpu: Number(values.cpu), network: values.network, settle: values.settle && Number(values.settle) };
const gpu = gpuMeter();
const out = { date: new Date().toISOString(), a: values.a, b: values.b, path: values.path, ...options, processor: cpus()[0].model, tests: {} };

for (const name of list.split(",")) {
  const runs = { a: [], b: [] };
  const beats = [];
  for (let run = 0; run < Number(values.runs); run++) {
    for (const side of run % 2 ? ["b", "a"] : ["a", "b"]) {
      const chrome = await launch();
      try {
        if (!out.chrome) {
          out.chrome = (await chrome.browser.send("Browser.getVersion")).product;
          out.renderer = (await chrome.browser.send("SystemInfo.getInfo")).gpu.auxAttributes.glRenderer;
        }
        beats.push(await pace(chrome));
        runs[side].push(await tasks[name]({ chrome, gpu, options, url: values[side] + values.path, laps: Number(values.laps) }));
      } catch (error) {
        console.error(`${name} ${side} ${run + 1}: ${error.message}`);
        process.exitCode = 1;
      } finally {
        await chrome.close();
      }
    }
  }
  out.tests[name] = { beats, a: middle(runs.a), b: middle(runs.b), runs };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(out, null, 1));
}
gpu.stop();

/* Los datos que se leen de un vistazo. El resto está en el archivo. */
const wanted = /(^|\.)(fps|worst|dropped|longest|blocking|blockingAll|longestAll|ttfb|fcp|lcp|cls|main|script|js|css|html|fonts|images|total|requests|heap|estimated|dedicated|arrays|nodes|listeners|slowest|renderer|gpu|busy|draws)$/;
const flat = (value, path = []) => Object.entries(value ?? {}).flatMap(([key, inner]) => key === "spread" || Array.isArray(inner) ? []
  : typeof inner === "number" ? [[[...path, key].join("."), inner, value.spread?.[key]]] : typeof inner === "object" ? flat(inner, [...path, key]) : []);
for (const [name, { beats, a, b }] of Object.entries(out.tests)) {
  console.log(`\n${name} · ${values.device} · pantalla ${Math.min(...beats)}–${Math.max(...beats)} Hz`);
  const other = new Map(flat(b).map(([key, ...rest]) => [key, rest]));
  for (const [key, value, spread] of flat(a)) {
    if (!wanted.test(key) || /screen|parts/i.test(key)) continue;
    const [now, range] = other.get(key) ?? [];
    const show = (one, two) => `${round(one ?? NaN, 2)}${two ? ` (${round(two[0], 2)}–${round(two[1], 2)})` : ""}`;
    console.log(`  ${key.padEnd(28)} ${show(value, spread).padEnd(32)} ${show(now, range)}`);
  }
}
