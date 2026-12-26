/* Los estados que se comparan. Cada uno deja la página en el mismo instante en
   cualquier versión y guarda el lienzo, la ventana o los dos. */

import { setTimeout as wait } from "node:timers/promises";
import { jump, press, type, visit } from "../page.mjs";

const BRAIN = "[aria-labelledby='hero-title'] canvas";
/* En dos columnas hay un hueco común. En una, cada respuesta tiene el suyo. */
const RELIEF = "#faq [data-stage] canvas";
const reliefOf = (page, item) => page.size.touch ? `[data-item=${item}] [data-slot] canvas` : RELIEF;
const FIBER = "#faq canvas:not([data-stage] canvas)";
const LETTER = "canvas[data-live]";
const NAME = "footer canvas";

const advance = (page, frames) => page.run((count) => window.__steady.advance(count), frames);
const free = (page) => page.run(() => window.__steady.free());
const point = (page, x, y, type = "mouseMoved", rest = {}) => page.send("Input.dispatchMouseEvent", { type, x, y, ...rest });
const boxOf = (page, selector) => page.run((target) => {
  const { left, top, width, height } = document.querySelector(target).getBoundingClientRect();
  return { left, top, width, height };
}, selector);

async function until(page, task, what, ...args) {
  for (let tries = 0; !(await page.run(task, ...args)); tries++) {
    if (tries > 150) throw new Error(`No llega: ${what}.`);
    await wait(100);
  }
}

async function born(page, canvas, frames) {
  await page.run((target, count) => window.__steady.stop(target, count), canvas, frames);
  await until(page, () => window.__steady.held, canvas);
}

/* Lleva la cuenta de lo que se guarda en cada estado. */
async function steps(page, keep, name, canvas, list) {
  let at = 0;
  for (const frames of list) {
    await advance(page, frames - at);
    at = frames;
    await keep.canvas(`${name}-${String(frames).padStart(3, "0")}`, canvas);
  }
}

export const states = {
  /* La apertura, detenida en varios instantes. En el teléfono, con sus planos. */
  async opening({ page, url, keep }) {
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: "addEventListener('DOMContentLoaded', () => { window.__layers = document.getAnimations().filter(({ timeline }) => timeline === document.timeline); })",
    });
    await visit(page, url, 3);
    for (const ms of [150, 350, 600, 900, 1300, 1750]) {
      await page.run((time) => {
        for (const canvas of document.querySelectorAll("canvas")) canvas.style.visibility = "hidden";
        /* Los ciclos de la luz se quedan en su primer instante. */
        for (const layer of window.__layers) {
          layer.pause();
          layer.currentTime = layer.effect.getComputedTiming().iterations === 1 ? time : 0;
        }
      }, ms);
      await wait(250);
      await keep.window(`opening-${String(ms).padStart(4, "0")}`);
    }
  },

  async hero({ page, url, keep }) {
    await visit(page, url, 0);
    if (!page.size.touch) {
      await born(page, BRAIN, 24);
      await keep.canvas("brain-024", BRAIN);
      await steps(page, keep, "brain-forming", BRAIN, [36, 66, 96, 116]);
      await steps(page, keep, "brain-rest", BRAIN, [60, 180, 420]);
    } else await wait(4000);
    await wait(1500);
    await keep.window("hero");
    if (page.size.touch) return;
    const { left, top, width, height } = await boxOf(page, BRAIN);
    const at = (x, y) => [left + width * x, top + height * y];
    await point(page, ...at(0.4, 0.45));
    await steps(page, keep, "brain-pointer", BRAIN, [6, 30]);
    for (const kind of ["mousePressed", "mouseReleased"]) await point(page, ...at(0.4, 0.45), kind, { button: "left", clickCount: 1 });
    await wait(300);
    await steps(page, keep, "brain-tap", BRAIN, [12, 30, 60]);
    await point(page, ...at(0.7, 0.6));
    await steps(page, keep, "brain-moved", BRAIN, [10, 40]);
    await point(page, 4, 4);
    await steps(page, keep, "brain-left", BRAIN, [20, 90]);
  },

  async wall({ page, url, keep }) {
    await visit(page, url, 2);
    await jump(page, "#projects");
    await wait(3000);
    await keep.window("wall-1");
    const step = await page.run(() => innerHeight * 0.6);
    for (let i = 2; i <= 5; i++) {
      await page.run((y) => scrollBy({ top: y, behavior: "instant" }), step);
      await wait(1700);
      await keep.window(`wall-${i}`);
    }
  },

  async faq({ page, url, keep }) {
    await visit(page, url, 2);
    await jump(page, "#faq");
    const names = await page.run(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
    await born(page, reliefOf(page, names[0]), 1);
    await steps(page, keep, "relief-arriving", reliefOf(page, names[0]), [12, 40, 90, 240]);
    await free(page);
    /* Las demás figuras se preparan en los ratos libres. */
    await wait(6000);
    await keep.window("faq-1");
    /* En el teléfono la primera ya está abierta y pulsarla la cerraría. */
    for (const [i, name] of [...names.slice(1, 7), ...page.size.touch ? [] : [names[0]]].entries()) {
      await page.run((key) => {
        const box = document.querySelector(`[data-item=${key}] [data-question]`).getBoundingClientRect();
        if (box.top < 60 || box.bottom > innerHeight - 60) scrollBy({ top: box.top - innerHeight * 0.2, behavior: "instant" });
      }, name);
      await wait(300);
      await advance(page, 1);
      await press(page, `[data-item=${name}] [data-question]`);
      if (!page.size.touch) await point(page, 4, 300);
      /* En una columna el lienzo tarda en mudarse a la respuesta nueva. */
      const list = page.size.touch ? [70, 110, 300] : i % 3 ? [30, 260] : [10, 24, 44, 70, 120, 260];
      await steps(page, keep, `relief-${name}`, reliefOf(page, name), list);
      if (!page.size.touch) await keep.canvas(`fiber-${name}`, FIBER);
      await wait(700);
      await keep.window(`faq-${name}`);
      if (!i && !page.size.touch) {
        const { left, top, width, height } = await boxOf(page, RELIEF);
        await point(page, left + width * 0.5, top + height * 0.45);
        await steps(page, keep, "relief-pointer", RELIEF, [6, 20]);
        await point(page, 4, 300);
        await advance(page, 90);
      }
      await free(page);
      await wait(300);
    }
  },

  async contact({ page, url, keep }) {
    await visit(page, url, 2);
    await jump(page, "#contact");
    await born(page, LETTER, 8);
    await steps(page, keep, "letter-arriving", LETTER, [12, 40, 70, 200]);
    await wait(600);
    await keep.window("contact-empty");
    await page.run(() => document.querySelector("#contact [name=kind][value=independent]").click());
    for (const [field, text] of [["name", "Ana"], ["email", "ana@example.com"], ["message", "Hola"]]) {
      await page.run((id) => document.getElementById(`contact-${id}`).focus({ preventScroll: true }), field);
      await type(page, text, 5);
      await steps(page, keep, `letter-${field}`, LETTER, [20, 150]);
    }
    await page.run(() => document.activeElement.blur());
    await advance(page, 60);
    await wait(500);
    await keep.window("contact-full");
    await press(page, "[data-send]");
    await steps(page, keep, "letter-sending", LETTER, [15, 40, 70, 100, 130, 300]);
    await wait(900);
    await keep.window("contact-done");
  },

  async footer({ page, url, keep }) {
    await visit(page, url, 2);
    await page.run(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await born(page, NAME, 1);
    await steps(page, keep, "name-carving", NAME, [20, 50, 80, 200]);
    await wait(500);
    await keep.window("footer");
    if (page.size.touch) return;
    const { left, top, width, height } = await boxOf(page, NAME);
    for (const [name, x, y] of [["left", 0.15, 0.3], ["middle", 0.5, 0.7], ["right", 0.9, 0.4]]) {
      await point(page, left + width * x, top + height * y);
      await steps(page, keep, `name-${name}`, NAME, [10, 90]);
    }
  },

  /* La fusión, detenida en varios instantes. */
  async passages({ page, url, keep }) {
    for (const hash of ["#top", "#projects", "#faq", "#contact"]) {
      await visit(page, url, 2);
      await page.run(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await wait(3500);
      await page.run((target) => document.querySelector(`footer nav a[href$="${target}"]`).click(), hash);
      await until(page, () => {
        const layers = document.getAnimations().filter(({ effect }) => effect.pseudoElement?.startsWith("::view-transition"));
        const running = layers.length > 0 && layers.some(({ playState }) => playState === "running");
        if (running) for (const layer of layers) layer.pause();
        window.__layers = running ? layers : null;
        return running;
      }, `la fusión hacia ${hash}`);
      for (const ms of [80, 160, 260, 400]) {
        await page.run((time) => { for (const layer of window.__layers) layer.currentTime = time; }, ms);
        await wait(150);
        await keep.window(`passage-${hash.slice(1)}-${ms}`);
      }
      await page.run(() => { for (const layer of window.__layers) layer.play(); });
      await wait(3500);
      await keep.window(`passage-${hash.slice(1)}-end`);
    }
  },

  /* Cada sección, quieta. Con `--still`, para repasar muchas pantallas. */
  async views({ page, url, keep }) {
    await visit(page, url, 0);
    /* El impulso no para nunca: se fotografía en un fotograma fijo. */
    const live = !page.size.touch && !(await page.run(() => matchMedia("(prefers-reduced-motion: reduce)").matches));
    if (live) await born(page, BRAIN, 240);
    else await wait(4000);
    await wait(1500);
    await keep.window("view-hero");
    await free(page);
    for (const [name, section, canvas] of [["wall", "#projects"], ["faq", "#faq", "#faq canvas"], ["contact", "#contact", LETTER]]) {
      await jump(page, section);
      if (canvas) await until(page, (target) => Boolean(document.querySelector(target)), name, canvas);
      /* La figura tarda más de tres segundos en quedarse quieta. */
      await wait(name === "faq" ? 6000 : 1800);
      await keep.window(`view-${name}`);
    }
    await page.run(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await until(page, () => Boolean(document.querySelector("footer canvas")), "footer");
    await wait(1500);
    await keep.window("view-footer");
  },

  async articles({ page, url, keep }) {
    const { origin, search } = new URL(url);
    for (const slug of ["fdi", "manos-que-ayudan", "llamadas-y-tickets"]) {
      await visit(page, `${origin}/proyectos/${slug}${search}`, 2);
      await keep.window(`article-${slug}`);
    }
  },
};
