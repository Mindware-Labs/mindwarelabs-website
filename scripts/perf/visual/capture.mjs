/* node scripts/perf/visual/capture.mjs <origen> <carpeta> [--device desktop]
   [--lang es] [--only hero,faq] [--still]
   Guarda el aspecto de cada sección en instantes repetibles. Con
   `compare.mjs`, dos carpetas dicen si una mejora cambia lo que se ve. */

import { mkdirSync, writeFileSync } from "node:fs";
import { launch } from "../chrome.mjs";
import { prepare } from "../page.mjs";
import { steady } from "./clock.mjs";
import { states } from "./states.mjs";

const [origin, folder, ...rest] = process.argv.slice(2);
const option = (name, fallback) => rest.includes(`--${name}`) ? rest[rest.indexOf(`--${name}`) + 1] : fallback;
const device = option("device", "desktop");
const lang = option("lang", "es");
const wanted = option("only", Object.keys(states).filter((name) => name !== "views").join()).split(",");
mkdirSync(folder, { recursive: true });

async function take(name) {
  const chrome = await launch();
  try {
    const page = await chrome.open();
    await prepare(page, { device, still: rest.includes("--still"), before: steady });
    const save = (file, data) => writeFileSync(`${folder}/${device}-${file}.png`, Buffer.from(data, "base64"));
    const keep = {
      async canvas(file, selector) {
        const data = await page.run((target) => window.__steady.read(target), selector);
        if (!data) throw new Error(`No hay lienzo en ${selector}.`);
        save(file, data);
      },
      async window(file) {
        save(file, (await page.send("Page.captureScreenshot", { format: "png" })).data);
      },
    };
    await states[name]({ page, url: `${origin}/?lang=${lang}`, keep });
  } finally {
    await chrome.close();
  }
}

/* De una en una: cada sección abre su propio navegador. */
for (const name of wanted) {
  try {
    await take(name);
  } catch (error) {
    console.error(`${name}: ${error.message}`);
    process.exitCode = 1;
  }
}
