/* Preparar una pestaña y moverse por ella como una persona. */

import { setTimeout as wait } from "node:timers/promises";
import { count, watch } from "./probe.mjs";
import { beats, blocking, median } from "./stats.mjs";
import { presented, traced } from "./trace.mjs";

export const devices = {
  desktop: { width: 1904, height: 953, density: 1 },
  laptop: { width: 1440, height: 900, density: 2 },
  tablet: { width: 820, height: 1180, density: 2, touch: true },
  phone: { width: 390, height: 844, density: 3, touch: true },
  /* El teléfono de Lighthouse. */
  moto: { width: 412, height: 823, density: 1.75, touch: true },
  /* Para comparar el aspecto. */
  hd: { width: 1280, height: 720, density: 1 },
  wxga: { width: 1366, height: 768, density: 1.25 },
  scaled: { width: 1536, height: 730, density: 1.5 },
  fullhd: { width: 1920, height: 1080, density: 1 },
  tiny: { width: 320, height: 568, density: 2, touch: true },
  small: { width: 360, height: 740, density: 3, touch: true },
  large: { width: 430, height: 932, density: 3, touch: true },
  landscape: { width: 844, height: 390, density: 3, touch: true },
  xga: { width: 1024, height: 768, density: 1 },
  iphone: { width: 375, height: 812, density: 3, touch: true },
  android: { width: 360, height: 800, density: 3, touch: true },
  tabletWide: { width: 1180, height: 820, density: 2, touch: true },
};

const networks = {
  /* La red lenta de Lighthouse. */
  slow4g: { latency: 150, downloadThroughput: 1_638_400 / 8, uploadThroughput: 750_000 / 8 },
};

const agent = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

export async function prepare(page, { device = "desktop", cpu = 1, network, still = false, meter = false, before } = {}) {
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
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `${before ? `(${before})();` : ""}(${watch})();${meter ? `(${count})();` : ""}` });
  page.size = { width, height, density, touch };
}

export async function visit(page, url, settle = 4) {
  const loaded = page.once("Page.loadEventFired");
  await page.send("Page.navigate", { url });
  await loaded;
  await wait(settle * 1000);
}

const height = (page) => page.run(() => ({ at: scrollY, end: document.documentElement.scrollHeight - innerHeight }));

/* Un dedo que sube o baja y se suelta en marcha, como en un teléfono. Chrome
   admite un gesto táctil sintético, pero no llega a mover la página. */
async function swipe(page, way, speed) {
  const { width, height: tall } = page.size;
  const x = Math.round(width / 2);
  const from = tall * (way > 0 ? 0.82 : 0.24);
  const touch = (type, touchPoints) => page.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [{ x, y: from }]);
  const began = performance.now();
  for (let gone = 0; gone < tall * 0.56; await wait(8)) {
    gone = Math.min(tall * 0.56, speed * (performance.now() - began) / 1000);
    await touch("touchMove", [{ x, y: Math.round(from - way * gone) }]);
  }
  await touch("touchEnd", []);
}

/* Desplazamiento continuo, con rueda o con el dedo. */
export async function scroll(page, distance, speed = 1600) {
  const { at, end } = await height(page);
  const goal = Math.min(end, Math.max(0, at + distance));
  const way = Math.sign(distance);
  if (page.size.touch) {
    for (let tries = 0; tries < 60 && (goal - (await height(page)).at) * way > 40; tries++) {
      await swipe(page, way, speed);
      await wait(120);
    }
  } else {
    /* Junto al borde: el gesto no arrastra el muro ni señala nada. */
    await page.send("Input.synthesizeScrollGesture", {
      x: Math.round(page.size.width * 0.985), y: Math.round(page.size.height / 2), yDistance: at - goal, speed,
      gestureSourceType: "mouse", preventFling: true,
    });
  }
  const moved = (await height(page)).at - at;
  /* Lo que el gesto gasta en arrancar no llega a la página. */
  if (Math.abs(moved) < Math.abs(goal - at) * 0.8 - 40) throw new Error(`La página avanzó ${Math.round(moved)} px de ${Math.round(goal - at)}.`);
}

/* Al sitio exacto, sin recorrido. */
export async function jump(page, selector) {
  await page.run((target) => document.querySelector(target)?.scrollIntoView({ behavior: "instant", block: "start" }), selector);
}

/* Pulsa como una persona: con el control a la vista y sin nada encima. En un
   teléfono puede quedar fuera de la ventana y la pulsación caería en el vacío. */
export async function press(page, selector) {
  const spot = await page.run((target) => {
    const node = document.querySelector(target);
    if (!node) return { missing: "no existe" };
    const seen = () => {
      const { left, top, width, height } = node.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2, out: top < 0 || top + height > innerHeight };
    };
    if (seen().out) node.scrollIntoView({ behavior: "instant", block: "center" });
    const { x, y } = seen();
    const hit = document.elementFromPoint(x, y);
    return hit && (node.contains(hit) || hit.contains(node)) ? { x, y } : { missing: `lo tapa ${hit?.className || hit?.nodeName}` };
  }, selector);
  if (spot.missing) throw new Error(`No se puede pulsar ${selector}: ${spot.missing}.`);
  page.pressed = (page.pressed ?? 0) + 1;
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

/* Ritmo de fotogramas mientras dura una acción. `fps` y compañía son avisos de
   `requestAnimationFrame`, lo que nota el código. `screen`, lo que el compositor
   llegó a enseñar. */
export async function rhythm(page, browser, action) {
  page.pressed = 0;
  const from = await page.run(() => { window.__perf.record(); window.__perf.clicks = 0; return performance.now(); });
  const { events } = await traced(browser, action);
  const { frames, long, loaf, clicks } = await page.run((start) => ({
    frames: window.__perf.halt(), clicks: window.__perf.clicks,
    long: window.__perf.long.filter(({ at }) => at >= start),
    loaf: window.__perf.loaf.filter(({ at }) => at >= start),
  }), from);
  if (clicks < page.pressed) throw new Error(`Llegaron ${clicks} pulsaciones de ${page.pressed}.`);
  return {
    ...beats(frames.slice(1).map((now, i) => now - frames[i])),
    screen: presented(events), clicks,
    long: long.length, longest: Math.round(Math.max(0, ...long.map(({ ms }) => ms))), blocking: Math.round(blocking(long)),
    loaf,
  };
}

/* Fotogramas por segundo de una página vacía: los que da la pantalla. */
export async function pace(chrome) {
  const page = await chrome.open();
  const gaps = await page.run(() => new Promise((done) => {
    const list = [];
    let last = 0;
    const beat = (now) => {
      if (last) list.push(now - last);
      last = now;
      if (list.length < 120) requestAnimationFrame(beat);
      else done(list);
    };
    requestAnimationFrame(beat);
  }));
  await page.close();
  return Math.round(10000 / median(gaps)) / 10;
}
