/* npm run test:browser [-- --browser chromium,firefox,webkit] [--url http://localhost:3000]
   Usa la página como una persona, en navegadores de verdad. Chromium es el Chrome
   instalado. Para Firefox y WebKit hacen falta los de Playwright:

     npx playwright-core install firefox webkit

   Las comprobaciones solo se apoyan en lo que también tenía la versión de Next.js:
   con --url se le pueden pasar a las dos. */

import assert from "node:assert/strict";
import { parseArgs } from "node:util";
import * as playwright from "playwright-core";

const { values } = parseArgs({ options: { browser: { type: "string", default: "chromium" }, url: { type: "string", default: "http://localhost:3000" }, only: { type: "string", default: "" } } });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true };
const desktop = { viewport: { width: 1440, height: 900 } };

const active = (page) => page.evaluate(() => { const { id, tagName, name, textContent } = document.activeElement; return id || name || tagName + textContent.trim().slice(0, 20); });
const until = (page, task, argument) => page.waitForFunction(task, argument, { timeout: 8000 });
const near = (page, id) => until(page, (target) => Math.abs(document.getElementById(target).getBoundingClientRect().top) < innerHeight * 0.35, id);
const front = (page) => page.locator("[data-note][data-active] h3").textContent();
const fill = async (page, { kind = "independent", name = "Ana $& Pérez", email = "ana@example.com", message = "Hola" } = {}) => {
  await page.locator(`#contact [value=${kind}]`).check({ force: true });
  await page.locator("#contact-name").fill(name);
  await page.locator("#contact-email").fill(email);
  await page.locator("#contact-message").fill(message);
};

const checks = {
  async "el menú funde con cada sección, cambia la dirección y lleva el foco"({ page, home }) {
    await home("es");
    for (const [name, id] of [["Proyectos", "projects"], ["Preguntas frecuentes", "faq"], ["Contacto", "contact"]]) {
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.locator("header nav").getByRole("link", { name }).click();
      await near(page, id);
      await until(page, (target) => location.hash === `#${target}` && document.activeElement.id === `${target}-title`, id);
      assert.equal(new URL(page.url()).search, "?lang=es");
      await page.waitForTimeout(700);
    }
    await page.locator("footer nav").getByRole("link", { name: "Inicio" }).click();
    await until(page, () => scrollY === 0 && !location.hash);
    await page.goBack();
    await near(page, "contact");
  },

  async "«Hablemos de tu proyecto» y la flecha del pie"({ page, home }) {
    await home("en");
    await page.locator("main").getByRole("link", { name: "Let" }).first().click();
    await until(page, () => document.activeElement.id === "contact-title");
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);
    await page.locator("footer [data-top]").click();
    await until(page, () => scrollY === 0);
  },

  async "el muro gira con los puntos, el teclado, los paneles, el arrastre y el desplazamiento"({ page, home }) {
    await home("es");
    await page.evaluate(() => document.getElementById("projects").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1500);
    assert.equal(await front(page), "Center Quest");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(900);
    assert.equal(await front(page), "Fundación Manos que Ayudan");
    assert.equal(await page.locator("#projects [data-status]").textContent(), "Fundación Manos que Ayudan");
    await page.locator("[data-stop='4']").click();
    await page.waitForTimeout(1000);
    const last = await front(page);
    assert.equal(last, "Sistema de solicitudes y reclamos");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1000);
    assert.equal(await front(page), "Center Quest", "da la vuelta");
    const box = await page.locator("[data-panel='0']").boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 80, box.y + box.height / 2, { steps: 4 });
    await page.mouse.move(box.x + box.width / 2 - 320, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(1000);
    assert.equal(await front(page), "Fundación Manos que Ayudan", "arrastrar no abre los detalles");
    await page.mouse.click(1400, 450);
    await page.waitForTimeout(1000);
    assert.equal(await front(page), "FDI", "un panel lateral pasa delante");
    await page.mouse.move(700, 450);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 180); await page.waitForTimeout(250); }
    await page.waitForTimeout(900);
    assert.notEqual(await front(page), "FDI");
    assert.equal(await page.locator("[data-stop][aria-pressed=true]").count(), 1);
  },

  async "de la portada al artículo, al siguiente y de vuelta al muro"({ page, home }) {
    await home("es");
    await page.evaluate(() => document.getElementById("projects").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1500);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1000);
    await page.locator("[data-note][data-active] [data-open]").click();
    await page.waitForURL("**/proyectos/manos-que-ayudan?lang=es");
    assert.equal(await page.locator("h1").textContent(), "Fundación Manos que Ayudan");
    await page.waitForTimeout(1000);
    await page.locator("header [rel=next]").click();
    await page.waitForURL("**/proyectos/fdi?lang=es");
    await page.waitForTimeout(1000);
    await page.locator("header [data-return]").click();
    await page.waitForURL("**/?lang=es&project=fdi#projects");
    await page.waitForTimeout(1500);
    assert.equal(await front(page), "FDI");
    assert.ok(await page.evaluate(() => Math.abs(document.querySelector("[data-track]").firstElementChild.getBoundingClientRect().top) < 40), "el muro queda fijo en su sitio");
    assert.equal(await active(page), "projects-title");
    await page.goBack();
    await page.waitForURL("**/proyectos/fdi?lang=es");
    await page.waitForTimeout(800);
    await page.locator("header a").nth(1).click();
    await page.waitForURL("**/?lang=es");
    assert.equal(await page.evaluate(() => scrollY), 0);
  },

  async "los módulos de un sistema se abren y se cierran"({ page, url }) {
    await page.goto(`${url}/proyectos/llamadas-y-tickets?lang=en`);
    const modules = page.locator("details");
    assert.equal(await modules.first().getAttribute("open"), "");
    await modules.nth(1).locator("summary").click();
    assert.equal(await modules.nth(1).getAttribute("open"), "");
    await page.keyboard.press("Enter");
    assert.equal(await modules.nth(1).getAttribute("open"), null);
  },

  async "las preguntas se eligen con el ratón, el teclado y la dirección"({ page, home, url }) {
    await home("es");
    await page.evaluate(() => document.getElementById("faq").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1200);
    const open = () => page.evaluate(() => [...document.querySelectorAll("[data-item][data-open]")].map(({ dataset }) => dataset.item));
    const names = await page.evaluate(() => [...document.querySelectorAll("[data-item]")].map(({ dataset }) => dataset.item));
    assert.deepEqual(await open(), [names[0]]);
    await page.locator(`[data-item=${names[2]}] [data-question]`).click();
    assert.deepEqual(await open(), [names[2]]);
    await page.keyboard.press("ArrowDown");
    assert.deepEqual(await open(), [names[3]]);
    await page.keyboard.press("End");
    assert.deepEqual(await open(), [names.at(-1)]);
    await page.waitForTimeout(1500);
    assert.ok(await page.locator("#faq [data-stage] canvas").count(), "hay relieve");
    await page.goto("about:blank");
    await page.goto(`${url}/?lang=es#faq-cost`);
    await until(page, () => document.querySelector("[data-item=cost]").dataset.open !== undefined);
  },

  async "el formulario avisa, conserva lo escrito, falla, reintenta, confirma y vuelve a empezar"({ page, home }) {
    await home("es");
    await page.evaluate(() => document.getElementById("contact").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1200);
    /* Nunca llega a Resend. */
    await page.route("**/api/contact", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.fulfill({ status: route.request().postDataJSON().email.endsWith("@error.test") ? 502 : 200, json: {} });
    });
    const send = page.locator("#contact [data-send]");
    const invalid = () => page.evaluate(() => [...document.querySelectorAll("#contact [aria-invalid=true]")].map(({ id, name }) => name || id || "kind"));
    await send.click();
    assert.deepEqual(await invalid(), ["kind", "name", "email", "message"]);
    assert.equal(await active(page), "kind");
    assert.equal(await page.locator("#contact-name-error").textContent(), "Indícanos tu nombre.");
    assert.equal(await page.locator("#contact-name").getAttribute("aria-describedby"), "contact-name-error");

    await page.locator("#contact [value=company]").check({ force: true });
    await until(page, () => !document.getElementById("contact-company").closest("[inert]"));
    await page.locator("#contact-company").fill("Ejemplo");
    await page.locator("#contact [value=venture]").check({ force: true });
    await until(page, () => Boolean(document.getElementById("contact-company").closest("[inert]")));
    assert.equal(await page.locator("#contact-company").inputValue(), "Ejemplo", "lo escrito se conserva");

    await page.locator("#contact-email").fill("ana@");
    await page.locator("#contact-message").focus();
    assert.ok((await invalid()).includes("email"));
    await page.locator("#contact-email").fill("ana@example.com");
    assert.ok(!(await invalid()).includes("email"), "se retira en cuanto deja de ser cierto");

    await fill(page, { email: "ana@error.test" });
    assert.deepEqual(await invalid(), []);
    await send.click();
    assert.equal(await page.locator("#contact form").getAttribute("aria-busy"), "true");
    assert.equal(await page.locator("#contact-name").getAttribute("readonly"), "");
    await until(page, () => document.querySelector("#contact form").dataset.stage === "failed");
    assert.match(await send.innerText(), /Reintentar/);
    assert.match(await page.locator("#contact form [role=status]").textContent(), /No pudimos/);
    assert.equal(await page.locator("#contact-message").inputValue(), "Hola");

    await page.locator("#contact-email").fill("ana@example.com");
    await page.locator("#contact-email").press("Enter");
    await until(page, () => document.querySelector("#contact form").dataset.stage === "done");
    const thanks = page.locator("#contact h2").nth(1);
    await until(page, () => /Ana \$& Pérez/.test(document.querySelectorAll("#contact h2")[1]?.textContent ?? ""));
    await until(page, () => document.activeElement === document.querySelectorAll("#contact h2")[1]);
    assert.equal(await page.evaluate(() => document.querySelector("#contact form").inert), true);
    await page.waitForTimeout(1500);
    assert.ok(await thanks.isVisible());

    await page.locator("#contact").getByRole("button", { name: "Enviar otro mensaje" }).click();
    await until(page, () => document.querySelector("#contact form").dataset.stage === "open");
    assert.equal(await page.locator("#contact-name").inputValue(), "");
    assert.equal(await active(page), "kind");
    await page.waitForTimeout(900);
    await fill(page, { name: "Luis" });
    await send.click();
    await until(page, () => /Luis/.test(document.querySelectorAll("#contact h2")[1]?.textContent ?? ""));
  },

  async "el correo se copia y, sin permiso, queda seleccionado"({ page, home, engine }) {
    await home("es");
    await page.evaluate(() => {
      window.copied = [];
      Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { if (window.denied) throw new Error("no"); window.copied.push(text); } } });
    });
    const button = page.locator("#contact").getByRole("button", { name: "Copiar" });
    await button.click();
    await until(page, () => window.copied.length === 1);
    assert.equal(await page.locator("#contact [role=status]").first().textContent(), "Copiado");
    await until(page, () => !document.querySelector("#contact [role=status]").textContent);
    await page.evaluate(() => { window.denied = true; });
    await button.click();
    await until(page, () => getSelection().toString().includes("@"));
    assert.ok(engine);
  },

  async "en el teléfono, el menú se abre, se cierra con Escape y al elegir"({ page, home }) {
    await home("es", phone);
    const toggle = page.locator("header button");
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector("header button")), true);
    await toggle.click();
    await page.waitForTimeout(500);
    await page.locator("header nav").getByRole("link", { name: "Contacto" }).click();
    await until(page, () => document.activeElement.id === "contact-title");
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  },

  async "en el teléfono quedan varias respuestas abiertas y se puede girar"({ page, home }) {
    await home("es", phone);
    await page.evaluate(() => document.getElementById("faq").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(1500);
    for (const name of await page.evaluate(() => [...document.querySelectorAll("[data-item]")].slice(1, 3).map(({ dataset }) => dataset.item))) {
      await page.locator(`[data-item=${name}] [data-question]`).click();
      await page.waitForTimeout(700);
    }
    assert.equal(await page.locator("[data-item][data-open]").count(), 3);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(700);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no hay desborde");
    assert.ok(await page.evaluate(() => document.querySelector("[data-poster] img, picture img").currentSrc.includes("brain-poster")));
  },

  async "con movimiento reducido no se pide la escena"({ page, home }) {
    const asked = [];
    page.on("request", (request) => asked.push(request.url()));
    await home("es", { ...desktop, reducedMotion: "reduce" });
    await page.waitForTimeout(1500);
    assert.ok(!asked.some((address) => /brain-surface|\.bin/.test(address)));
    await page.locator("header nav").getByRole("link", { name: "Contacto" }).click();
    await near(page, "contact");
  },

  async "sin JavaScript se lee todo y los enlaces funcionan"({ page, home }) {
    await home("en", { ...desktop, javaScriptEnabled: false });
    assert.ok(await page.locator("h1").isVisible());
    assert.equal(await page.locator("#faq [data-answer]").filter({ visible: true }).count(), 6);
    assert.equal(await page.locator("#projects [data-note] a[data-open]").filter({ visible: true }).count(), 5);
    assert.equal(await page.locator("#contact form").isVisible(), false);
    await page.locator("header nav").getByRole("link", { name: "Contact" }).click();
    assert.match(page.url(), /#contact$/);
  },

  async "el logo de la portada sube y deja la dirección limpia"({ page, home, url }) {
    await home("es", { ...desktop, locale: "es-DO" });
    await page.locator("header a").first().click();
    await until(page, () => location.pathname === "/" && !location.search);
    assert.equal(await page.locator("html").getAttribute("lang"), "es");
    assert.equal(page.url(), `${url}/`);
  },
};

let failures = 0;
async function run(engine, name, check) {
  /* Chrome con la gráfica del equipo: sin ella no hay WebGL 2 que probar. */
  const browser = await playwright[engine].launch(engine === "chromium" ? { channel: "chrome" } : {});
  const problems = [];
  try {
    let page;
    const start = async (options = desktop) => {
      const context = await browser.newContext(options);
      page = await context.newPage();
      page.on("pageerror", ({ message }) => problems.push(message));
      page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
      page.on("response", (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`); });
      return page;
    };
    await start();
    const url = values.url;
    /* `home` puede cambiar de dispositivo, y con él de pestaña: la prueba siempre
       habla con la actual y lo que escucha se repite en la nueva. */
    const listeners = [];
    const current = new Proxy({}, {
      get(_, key) {
        if (key === "on") return (...args) => { listeners.push(args); page.on(...args); };
        return typeof page[key] === "function" ? page[key].bind(page) : page[key];
      },
    });
    const home = async (lang, options) => {
      if (options) {
        await start(options);
        for (const args of listeners) page.on(...args);
      }
      await page.goto(`${url}/?lang=${lang}`);
      await page.waitForTimeout(options?.javaScriptEnabled === false ? 200 : 1200);
    };
    await check({ page: current, home, url, engine });
    assert.deepEqual(problems, [], "la consola y la red, limpias");
    console.log(`✔ ${engine} · ${name}`);
  } catch (error) {
    failures++;
    console.log(`✖ ${engine} · ${name}\n    ${error.message.split("\n").slice(0, 8).join("\n    ")}${problems.length ? `\n    ${problems.join("\n    ")}` : ""}`);
  } finally {
    await browser.close();
  }
}

/* De cuatro en cuatro: son navegadores independientes y ninguno mide tiempos. */
const queue = values.browser.split(",").flatMap((engine) => Object.entries(checks).filter(([name]) => name.includes(values.only)).map(([name, check]) => () => run(engine, name, check)));
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await queue.shift()(); }));
console.log(failures ? `${failures} fallos.` : "Todo en orden.");
process.exitCode = failures ? 1 : 0;
