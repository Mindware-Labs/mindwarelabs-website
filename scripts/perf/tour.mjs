/* Entrar en los artículos y volver, muchas veces. Cada página es un documento
   nuevo: si algo del anterior quedara vivo, se vería en `documents` y `nodes`. */

import { setTimeout as wait } from "node:timers/promises";
import { census } from "./census.mjs";
import { held } from "./memory.mjs";
import { jump, prepare, press, visit } from "./page.mjs";

/* Pulsa un enlace y espera a que la página de destino haya cargado. */
async function follow(page, selector) {
  const loaded = page.once("Page.loadEventFired");
  await press(page, selector);
  await loaded;
  await wait(1500);
}

export async function tour(setup) {
  const { chrome, url, options, laps } = setup;
  const page = await chrome.open();
  await prepare(page, { ...options, meter: true, before: census });
  await visit(page, url, 3);
  const out = { start: await held(setup, page) };
  for (let turn = 1; turn <= laps; turn++) {
    await jump(page, "#projects");
    await wait(1500);
    await follow(page, "[data-note][data-active] [data-open]");
    await follow(page, 'a[rel="next"]');
    await follow(page, "a[data-return]");
    out[`lap${turn}`] = await held(setup, page);
  }
  await page.close();
  return out;
}
