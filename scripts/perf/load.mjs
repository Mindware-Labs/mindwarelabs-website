/* La carga de una página, en una pestaña nueva y con la caché vacía o llena. */

import { metrics } from "./system.mjs";
import { prepare, visit } from "./page.mjs";
import { blocking } from "./stats.mjs";
import { tasks, traced } from "./trace.mjs";

/* De qué se compone el LCP: respuesta del servidor, espera hasta pedir el
   recurso, descarga y lo que tarda en verse. Un texto no se descarga. */
function parts() {
  const [navigation] = performance.getEntriesByType("navigation");
  const { lcp, lcpUrl, lcpOf, cls, long } = window.__perf;
  const ttfb = navigation.responseStart;
  const file = lcpUrl && performance.getEntriesByName(lcpUrl)[0];
  const asked = file ? Math.max(ttfb, file.requestStart || file.startTime) : ttfb;
  const arrived = file ? Math.max(asked, file.responseEnd) : ttfb;
  return {
    ttfb, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0, lcp, lcpOf, cls, long, loadEnd: navigation.loadEventEnd,
    lcpParts: { waitToAsk: asked - ttfb, download: arrived - asked, render: lcp - arrived },
  };
}

export async function load({ chrome, url, options, warm = false }) {
  const page = await chrome.open();
  await prepare(page, options);
  if (warm) await visit(page, url, 3);
  const files = new Map();
  page.on("Network.responseReceived", ({ requestId, response, type: kind }) => files.set(requestId, { url: response.url, kind, bytes: 0 }));
  page.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { if (files.has(requestId)) files.get(requestId).bytes = encodedDataLength; });
  const settle = options.network ? 8 : 4;
  const { events } = await traced(chrome.browser, () => visit(page, url, settle), ["toplevel", "devtools.timeline", "loading"]);
  const now = await metrics(page);
  const { long, ...times } = await page.run(parts);
  const list = [...files.values()];
  const weigh = (test) => list.filter(test).reduce((sum, { bytes }) => sum + bytes, 0);
  await page.close();
  const all = tasks(events);
  return {
    ...times,
    /* Lo que retiene la página desde la primera pintura hasta el final de la
       prueba: según ella misma y según el navegador, que ve también lo suyo. */
    blocking: blocking(long.filter(({ at }) => at > times.fcp)), blockingAll: all?.blocking ?? 0,
    longest: Math.max(0, ...long.map(({ ms }) => ms)), longestAll: Math.max(0, ...(all?.list ?? []).map(({ ms }) => ms)), tasks: long.length,
    script: 1000 * now.ScriptDuration, layout: 1000 * now.LayoutDuration, styles: 1000 * now.RecalcStyleDuration, main: 1000 * now.TaskDuration,
    heap: now.JSHeapUsedSize / 2 ** 20,
    requests: list.length, total: weigh(() => true), js: weigh(({ kind }) => kind === "Script"), css: weigh(({ kind }) => kind === "Stylesheet"),
    images: weigh(({ kind }) => kind === "Image"), fonts: weigh(({ kind }) => kind === "Font"), html: weigh(({ kind }) => kind === "Document"),
    slow: all?.list ?? [],
    files: list.map((file) => ({ ...file, url: file.url.replace(/^https?:\/\/[^/]+/, "") })).sort((a, b) => b.bytes - a.bytes),
  };
}
