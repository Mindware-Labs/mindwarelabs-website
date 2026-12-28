/* Lo que se mide después de cargar. Cada prueba abre su propia pestaña, con la
   caché vacía. */

import { setTimeout as wait } from "node:timers/promises";
import { jump, prepare, press, rhythm, scroll, type, visit } from "./page.mjs";
import { spent } from "./system.mjs";

const bottom = (page) => page.run(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));

async function open({ chrome, url, options }, settle, meter = false) {
  const page = await chrome.open();
  await prepare(page, { ...options, meter });
  await visit(page, url, options.settle || settle);
  return page;
}

/* Reposo: qué se gasta en cada sección sin tocar nada. */
export async function rest(setup) {
  const page = await open(setup, 5, true);
  const tools = { browser: setup.chrome.browser, page, gpu: setup.gpu };
  const out = { top: await spent(tools, 4) };
  for (const [name, go] of [["projects", () => jump(page, "#projects")], ["faq", () => jump(page, "#faq")], ["contact", () => jump(page, "#contact")], ["footer", () => bottom(page)], ["back", () => jump(page, "body")]]) {
    await go();
    await wait(5000);
    out[name] = await spent(tools, 4);
  }
  await page.close();
  return out;
}

/* Desplazamiento de arriba abajo y vuelta, dos veces. */
export async function travel(setup, speed = 1600) {
  const page = await open(setup, 4);
  const { browser } = setup.chrome;
  const height = await page.run(() => document.documentElement.scrollHeight - innerHeight);
  const out = { height };
  for (const lap of [1, 2]) {
    for (const [way, distance] of [["down", height], ["up", -height]]) {
      let cost;
      const beat = await rhythm(page, browser, async () => { cost = await spent({ browser, page, gpu: { read: async () => null } }, 0, () => scroll(page, distance, speed)); });
      out[`${way}${lap}`] = { ...beat, main: cost.main, script: cost.script, styles: cost.styles, layouts: cost.layouts };
      await wait(1000);
    }
  }
  out.cls = await page.run(() => window.__perf.cls);
  await page.close();
  return out;
}

/* Con prisa: a tirones, cambiando de sentido y sin esperar a que nada termine. */
export async function rush(setup) {
  const page = await open(setup, 3);
  const { browser } = setup.chrome;
  const go = (list, speed) => rhythm(page, browser, async () => { for (const part of list) await scroll(page, Math.round(part * page.size.height), speed); });
  const out = { fast: await go([6, -5], 6000), turns: await go([2, -1, 2, -1, 2, -1, 2, -1], 3000) };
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

/* Las seis preguntas: primera visita, segunda vuelta y cambios seguidos. */
export async function faq(setup) {
  const page = await open(setup, 3);
  const { browser } = setup.chrome;
  const arriving = await rhythm(page, browser, async () => { await jump(page, "#faq"); await wait(3000); });
  const names = await page.run(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
  const ask = (name) => press(page, `[data-item=${name}] [data-question]`);
  /* Sin esperar a nada: ninguna figura está preparada todavía. */
  const quickFirst = await rhythm(page, browser, async () => { for (const name of names.slice(1)) { await ask(name); await wait(260); } await wait(2500); });
  quickFirst.events = await eventsOf(page);
  const ahead = await rhythm(page, browser, () => wait(3000));
  const out = { arriving, quickFirst, ahead };
  for (const lap of ["first", "second"]) {
    out[lap] = await rhythm(page, browser, async () => { for (const name of names) { await ask(name); await wait(1500); } });
    out[lap].events = await eventsOf(page);
  }
  out.quick = await rhythm(page, browser, async () => { for (let i = 0; i < 14; i++) { await ask(names[(i * 5 + 1) % names.length]); await wait(160); } await wait(2500); });
  out.quick.events = await eventsOf(page);
  await page.close();
  return out;
}

/* El formulario entero: escribir, enviar, confirmar y volver. */
export async function contact(setup) {
  const page = await open(setup, 3);
  const { browser } = setup.chrome;
  const arriving = await rhythm(page, browser, async () => { await jump(page, "#contact"); await wait(3000); });
  const typing = await rhythm(page, browser, async () => {
    await page.run(() => document.querySelector("#contact [name=kind]").click());
    for (const [field, text] of [["name", "Prueba"], ["company", "Ejemplo"], ["email", "prueba@example.com"], ["message", "Un mensaje de prueba con varias palabras para medir."]]) {
      await page.run((id) => document.getElementById(`contact-${id}`).focus({ preventScroll: true }), field);
      await type(page, text);
    }
  });
  typing.events = await eventsOf(page);
  const pressed = await now(page);
  const sending = await rhythm(page, browser, async () => { await press(page, "[data-send]"); await wait(3800); });
  sending.events = await eventsOf(page, pressed);
  const stage = await page.run(() => document.querySelector("[data-contact] [data-stage]").dataset.stage);
  if (stage !== "done") throw new Error(`El envío simulado quedó en ${stage}.`);
  await page.close();
  return { arriving, typing, sending };
}

/* Del pie a cada sección, dos veces. La primera puede estrenar dibujos. */
export async function passages(setup) {
  const page = await open(setup, 3);
  const { browser } = setup.chrome;
  const out = {};
  for (const lap of ["first", "second"]) {
    for (const [name, target] of [["top", "#top"], ["projects", "#projects"], ["faq", "#faq"], ["contact", "#contact"]]) {
      await bottom(page);
      await wait(1500);
      const from = await now(page);
      const beat = await rhythm(page, browser, async () => { await press(page, `footer nav a[href$="${target}"]`); await wait(1200); });
      out[`${name}-${lap}`] = { ...beat, events: await eventsOf(page, from) };
    }
  }
  await page.close();
  return out;
}

/* Un solo descenso, a ritmo de lectura, desde el momento que marque --settle. */
export async function descent(setup, speed = 1600) {
  const page = await open(setup, 1);
  const long = await page.run(() => document.documentElement.scrollHeight - innerHeight);
  const out = { down: await rhythm(page, setup.chrome.browser, () => scroll(page, long, speed)) };
  out.cls = await page.run(() => window.__perf.cls);
  await page.close();
  return out;
}
export const slow = (setup) => descent(setup, 700);

const key = async (page, name, code) => {
  for (const type of ["keyDown", "keyUp"]) await page.send("Input.dispatchKeyEvent", { type, key: name, code: name, windowsVirtualKeyCode: code });
};

/* Lo que se hace con la página ya abierta y no es desplazarse: girar el muro con el
   teclado, mover el cerebro, cambiar la ventana, girar el teléfono, irse a otra
   pestaña y recorrer la página con Tab. */
export async function moments(setup) {
  const page = await open(setup, 4);
  const { browser } = setup.chrome;
  const { width, height, density, touch } = page.size;
  const size = (across, down) => page.send("Emulation.setDeviceMetricsOverride", { width: across, height: down, deviceScaleFactor: density, mobile: Boolean(touch) });
  const out = {};
  if (!touch) {
    out.brain = await rhythm(page, browser, async () => {
      for (let i = 0; i < 60; i++) { await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: width * (0.72 + 0.1 * Math.sin(i / 6)), y: height * (0.5 + 0.15 * Math.cos(i / 7)) }); await wait(16); }
      for (let i = 0; i < 4; i++) {
        for (const type of ["mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, x: width * 0.72, y: height * 0.5, button: "left", clickCount: 1 });
        await wait(300);
      }
    });
    out.brain.events = await eventsOf(page);
  }
  out.resize = await rhythm(page, browser, async () => { for (const part of [0.92, 0.84, 0.92, 1]) { await size(Math.round(width * part), height); await wait(450); } });
  await jump(page, "#projects");
  await wait(2000);
  if (!touch) {
    out.turns = await rhythm(page, browser, async () => { for (let i = 0; i < 12; i++) { await key(page, i < 8 ? "ArrowRight" : "ArrowLeft", i < 8 ? 39 : 37); await wait(420); } await wait(900); });
    out.turns.events = await eventsOf(page);
    out.tab = await rhythm(page, browser, async () => { for (let i = 0; i < 20; i++) { await key(page, "Tab", 9); await wait(120); } });
    out.tab.events = await eventsOf(page);
  } else {
    await jump(page, "#faq");
    await wait(2500);
    out.rotate = await rhythm(page, browser, async () => { await size(height, width); await wait(1200); await size(width, height); await wait(1200); });
  }
  await jump(page, "body");
  await wait(600);
  await page.away(1500);
  out.back = await rhythm(page, browser, () => wait(1500));
  await page.close();
  return out;
}
