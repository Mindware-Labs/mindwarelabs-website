/* Mide el rendimiento de la página servida en una dirección local.

     node scripts/perf/measure.mjs http://localhost:3000 load,rest,travel salida.json

   Pruebas: first (primera visita con un Chrome nuevo), load, warm (con la caché
   llena), rest, travel, faq, contact y memory.

   Opciones: --device desktop|laptop|tablet|phone, --cpu 4, --network slow4g,
   --runs 5, --still (movimiento reducido), --headed (ventana visible),
   --path /proyectos/fdi. Con --primed se recorre antes la página una vez: así
   no cuentan los sombreadores que Chrome compila la primera vez que ve una
   página y que después guarda. Con --integrated usa la gráfica integrada, si el
   equipo tiene dos. Medir siempre una compilación de producción y no
   comparar cifras de equipos o ventanas distintas. */

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { launch } from "./chrome.mjs";
import { memory } from "./memory.mjs";
import { contact, faq, first, load, rest, travel } from "./scenarios.mjs";
import { gpuMeter } from "./system.mjs";

const scenarios = {
  first, load, rest, travel, faq, contact, memory,
  warm: (setup) => load({ ...setup, warm: true }),
};

const { values, positionals: [origin = "http://localhost:3000", list = "load", file] } = parseArgs({
  allowPositionals: true,
  options: {
    device: { type: "string", default: "desktop" },
    cpu: { type: "string", default: "1" },
    runs: { type: "string" },
    network: { type: "string" },
    path: { type: "string", default: "/?lang=es" },
    still: { type: "boolean", default: false },
    headed: { type: "boolean", default: false },
    primed: { type: "boolean", default: false },
    integrated: { type: "boolean", default: false },
  },
});

const open = () => launch({ headed: values.headed, extra: values.integrated ? ["--force_low_power_gpu"] : [] });
const chrome = await open();
const gpu = gpuMeter();
const options = { device: values.device, cpu: Number(values.cpu), network: values.network, still: values.still };
try {
  const { gpu: { auxAttributes } } = await chrome.browser.send("SystemInfo.getInfo");
  const { product } = await chrome.browser.send("Browser.getVersion");
  const out = { date: new Date().toISOString(), origin, path: values.path, ...options, primed: values.primed, chrome: product, renderer: auxAttributes.glRenderer };
  if (values.primed) {
    await travel({ chrome, gpu, options, url: origin + values.path, runs: 1 });
    await contact({ chrome, url: origin + values.path, options });
  }
  for (const name of list.split(",")) {
    if (!scenarios[name]) throw new Error(`No existe la prueba ${name}.`);
    out[name] = await scenarios[name]({ chrome, open, gpu, options, url: origin + values.path, ...(values.runs && { runs: Number(values.runs) }) });
  }
  const text = JSON.stringify(out, null, 2);
  if (file) writeFileSync(file, text);
  else console.log(text);
} finally {
  gpu.stop();
  await chrome.close();
}
