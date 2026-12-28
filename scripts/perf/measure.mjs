/* Mide el rendimiento de la página servida en una dirección local.

     node scripts/perf/measure.mjs http://localhost:4321 load,rest,travel salida.json

   Pruebas: first (primera visita, siempre con un Chrome nuevo), load, warm (con
   la caché llena), rest, travel, rush, faq, contact, passages, memory (una sesión
   larga en la portada) y tour (entrar y salir de los artículos).

   Opciones: --device desktop|laptop|tablet|phone|moto, --cpu 4, --network slow4g,
   --runs 5 (repeticiones: se guardan la mediana, el mínimo y el máximo), --still
   (movimiento reducido), --headed (ventana visible), --path /proyectos/fdi. Con
   --fresh cada repetición estrena un Chrome; sin él comparten uno. Con --primed se
   recorre antes la página una vez: así no cuentan los sombreadores que Chrome
   compila la primera vez que ve una página y que después guarda. Con --integrated
   usa la gráfica integrada, si el equipo tiene dos. Con --settle 9 cada prueba
   espera esos segundos después de cargar, en vez de los suyos: el ensayo de lo que
   hay más abajo termina hacia los 6,5.

   Cada resultado anota en `beat` el ritmo de la pantalla con una página vacía. Si
   el monitor se apaga, Chrome pasa a un temporizador irregular de unos 56 fps: esas
   cifras solo se pueden comparar con otras tomadas igual.

   Medir siempre una compilación de producción, sin otro trabajo en el equipo, y no
   comparar cifras de equipos o ventanas distintas. Un teléfono aquí es una
   simulación: mismas medidas y menos procesador, pero la gráfica es la de este
   equipo. */

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { cpus } from "node:os";
import { launch } from "./chrome.mjs";
import { load } from "./load.mjs";
import { memory } from "./memory.mjs";
import { contact, descent, faq, moments, passages, rest, rush, slow, travel } from "./scenarios.mjs";
import { pace } from "./page.mjs";
import { middle } from "./stats.mjs";
import { gpuMeter } from "./system.mjs";
import { tour } from "./tour.mjs";

const scenarios = {
  load, rest, travel, rush, faq, contact, passages, memory, tour, descent, slow, moments,
  first: load,
  warm: (setup) => load({ ...setup, warm: true }),
};

const { values, positionals: [origin = "http://localhost:4321", list = "load", file] } = parseArgs({
  allowPositionals: true,
  options: {
    device: { type: "string", default: "desktop" },
    cpu: { type: "string", default: "1" },
    runs: { type: "string", default: "1" },
    network: { type: "string" },
    path: { type: "string", default: "/?lang=es" },
    laps: { type: "string", default: "4" },
    settle: { type: "string" },
    still: { type: "boolean", default: false },
    headed: { type: "boolean", default: false },
    fresh: { type: "boolean", default: false },
    primed: { type: "boolean", default: false },
    integrated: { type: "boolean", default: false },
  },
});

const url = origin + values.path;
const options = { device: values.device, cpu: Number(values.cpu), network: values.network, still: values.still, settle: values.settle && Number(values.settle) };
const open = () => launch({ headed: values.headed, extra: values.integrated ? ["--force_low_power_gpu"] : [] });
const gpu = gpuMeter();
let chrome = await open();

async function repeat(name) {
  const fresh = values.fresh || name === "first";
  const runs = [];
  for (let run = 0; run < Number(values.runs); run++) {
    if (fresh && run) {
      await chrome.close();
      chrome = await open();
    }
    runs.push(await scenarios[name]({ chrome, gpu, options, url, laps: Number(values.laps) }));
  }
  return runs.length > 1 ? middle(runs) : runs[0];
}

try {
  const { gpu: { auxAttributes } } = await chrome.browser.send("SystemInfo.getInfo");
  const { product } = await chrome.browser.send("Browser.getVersion");
  const out = {
    date: new Date().toISOString(), origin, path: values.path, ...options, fresh: values.fresh, primed: values.primed,
    chrome: product, renderer: auxAttributes.glRenderer, processor: cpus()[0].model, system: process.platform,
    beat: await pace(chrome),
  };
  if (values.primed) {
    await travel({ chrome, gpu, options, url });
    await contact({ chrome, gpu, options, url });
  }
  for (const name of list.split(",")) {
    if (!scenarios[name]) throw new Error(`No existe la prueba ${name}.`);
    out[name] = await repeat(name);
  }
  const text = JSON.stringify(out, null, 2);
  if (file) writeFileSync(file, text);
  else console.log(text);
} finally {
  gpu.stop();
  await chrome.close();
}
