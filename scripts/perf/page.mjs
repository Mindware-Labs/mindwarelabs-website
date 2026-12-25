/* Preparar una pestaña y moverse por ella como una persona. */

import { setTimeout as wait } from "node:timers/promises";
import { count, watch } from "./probe.mjs";

export const devices = {
  desktop: { width: 1904, height: 953, density: 1 },
  laptop: { width: 1440, height: 900, density: 2 },
  tablet: { width: 820, height: 1180, density: 2, touch: true },
  phone: { width: 390, height: 844, density: 3, touch: true },
};

const networks = {
  /* La red lenta de Lighthouse. */
  slow4g: { latency: 150, downloadThroughput: 1_638_400 / 8, uploadThroughput: 750_000 / 8 },
};

const agent = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

export async function prepare(page, { device = "desktop", cpu = 1, network, still = false, meter = false } = {}) {
  const { width, height, density, touch = false } = devices[device];
  await Promise.all(["Page", "Runtime", "Network", "Performance"].map((domain) => page.send(`${domain}.enable`)));
  await page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: density, mobile: touch });
  if (touch) {
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await page.send("Emulation.setUserAgentOverride", { userAgent: agent });
  }
  if (still) await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  if (cpu > 1) await page.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  if (network) await page.send("Network.emulateNetworkConditions", { offline: false, ...networks[network] });
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${watch})();${meter ? `(${count})();` : ""}` });
  page.size = { width, height, touch };
}

export async function visit(page, url, settle = 4) {
  const loaded = page.once("Page.loadEventFired");
  await page.send("Page.navigate", { url });
  await loaded;
  await wait(settle * 1000);
}

/* Desplazamiento continuo, con rueda o con el dedo. */
export async function scroll(page, distance, speed = 1600) {
  const { width, height, touch } = page.size;
  /* Junto al borde: el gesto no arrastra el muro ni señala nada. */
  await page.send("Input.synthesizeScrollGesture", {
    x: Math.round(width * 0.985), y: Math.round(height / 2), yDistance: -distance, speed,
    gestureSourceType: touch ? "touch" : "mouse", preventFling: true,
  });
}

/* Al sitio exacto, sin recorrido. */
export async function jump(page, selector) {
  await page.run((target) => document.querySelector(target)?.scrollIntoView({ behavior: "instant", block: "start" }), selector);
}

export async function press(page, selector) {
  const spot = await page.run((target) => {
    const { left, top, width, height } = document.querySelector(target).getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  }, selector);
  if (page.size.touch) {
    await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [spot] });
    await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    return;
  }
  await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...spot });
  for (const type of ["mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, ...spot, button: "left", clickCount: 1 });
}

export const type = async (page, text, each = 40) => {
  for (const letter of text) {
    await page.send("Input.dispatchKeyEvent", { type: "keyDown", text: letter, key: letter });
    await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: letter });
    await wait(each);
  }
};

/* Ritmo de fotogramas mientras dura una acción. */
export async function rhythm(page, action) {
  await page.run(() => window.__perf.record());
  const from = await page.run(() => performance.now());
  await action();
  const frames = await page.run(() => window.__perf.halt());
  const { long, loaf } = await page.run((start) => ({
    long: window.__perf.long.filter(({ at }) => at >= start),
    loaf: window.__perf.loaf.filter(({ at }) => at >= start),
  }), from);
  const gaps = frames.slice(1).map((now, i) => now - frames[i]).sort((a, b) => a - b);
  const at = (part) => Math.round(10 * (gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * part))] ?? 0)) / 10;
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  return {
    fps: Math.round(10_000 * gaps.length / total) / 10, p50: at(0.5), p95: at(0.95), p99: at(0.99), worst: at(1),
    /* Fotogramas de 60 Hz que no llegaron. */
    dropped: gaps.reduce((sum, gap) => sum + Math.max(0, Math.round(gap / (1000 / 60)) - 1), 0),
    long: long.length, longest: Math.round(Math.max(0, ...long.map(({ ms }) => ms))),
    blocking: Math.round(long.reduce((sum, { ms }) => sum + Math.max(0, ms - 50), 0)),
    loaf,
  };
}
