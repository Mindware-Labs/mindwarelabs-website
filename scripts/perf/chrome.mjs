/* Un Chrome propio, con perfil temporal, dirigido por su protocolo. Sin
   dependencias: usa el WebSocket de Node.js. */

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const places = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const flags = [
  "--remote-debugging-port=0", "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--disable-background-networking", "--disable-component-update", "--disable-sync", "--mute-audio",
  "--force-color-profile=srgb", "--enable-precise-memory-info",
];

/* Un canal hacia una pestaña o, sin `sessionId`, hacia el navegador. */
export class Session {
  constructor(link, sessionId) {
    this.link = link;
    this.sessionId = sessionId;
  }

  send(method, params = {}) { return this.link.send(method, params, this.sessionId); }

  on(method, listener) { return this.link.on(method, this.sessionId, listener); }

  once(method, limit = 30_000) {
    return new Promise((resolve, reject) => {
      const late = setTimeout(() => reject(new Error(`Sin respuesta: ${method}`)), limit);
      const stop = this.on(method, (params) => { clearTimeout(late); stop(); resolve(params); });
    });
  }

  /* Ejecuta una función en la página y devuelve su resultado. */
  async run(task, ...args) {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", {
      expression: `(${task})(${args.map((value) => JSON.stringify(value)).join()})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
}

class Link {
  constructor(socket) {
    this.socket = socket;
    this.last = 0;
    this.waiting = new Map();
    this.listeners = new Set();
    socket.onmessage = ({ data }) => this.receive(JSON.parse(data));
  }

  send(method, params, sessionId) {
    const id = ++this.last;
    this.socket.send(JSON.stringify({ id, method, params, sessionId }));
    return new Promise((resolve, reject) => this.waiting.set(id, { resolve, reject, method }));
  }

  on(method, sessionId, listener) {
    const entry = { method, sessionId, listener };
    this.listeners.add(entry);
    return () => this.listeners.delete(entry);
  }

  receive({ id, result, error, method, params, sessionId }) {
    if (id) {
      const { resolve, reject, method: asked } = this.waiting.get(id);
      this.waiting.delete(id);
      return error ? reject(new Error(`${asked}: ${error.message}`)) : resolve(result);
    }
    for (const entry of [...this.listeners]) if (entry.method === method && entry.sessionId === sessionId) entry.listener(params);
  }
}

/* Con `kept` se reutiliza una carpeta de perfil y no se borra al cerrar: así se
   mide lo que encuentra quien ya había abierto la página otro día. */
export async function launch({ headed = false, extra = [], kept } = {}) {
  const path = places.find((place) => place && existsSync(place));
  if (!path) throw new Error("No se encuentra Chrome. Indicar su ruta en CHROME_PATH.");
  const profile = kept ?? await mkdtemp(join(tmpdir(), "mindware-perf-"));
  await rm(join(profile, "DevToolsActivePort"), { force: true });
  const child = spawn(path, [...flags, ...(headed ? [] : ["--headless=new"]), ...extra, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  const file = join(profile, "DevToolsActivePort");
  for (let tries = 0; !existsSync(file); tries++) {
    if (tries > 150) throw new Error("Chrome no responde.");
    await wait(100);
  }
  await wait(100);
  const [port, route] = (await readFile(file, "utf8")).split("\n");
  const socket = new WebSocket(`ws://127.0.0.1:${port}${route.trim()}`);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const link = new Link(socket);
  const browser = new Session(link);

  return {
    browser,
    /* Una pestaña en un contexto nuevo: caché y sesión vacías. */
    async open() {
      const { browserContextId } = await browser.send("Target.createBrowserContext");
      const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
      const page = new Session(link, sessionId);
      /* Otra pestaña delante, como quien cambia de ventana, y vuelta. */
      page.away = async (time) => {
        const other = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
        await browser.send("Target.activateTarget", other);
        await wait(time);
        await browser.send("Target.closeTarget", other);
        await browser.send("Target.activateTarget", { targetId });
      };
      page.close = () => browser.send("Target.disposeBrowserContext", { browserContextId });
      return page;
    },
    async close() {
      const gone = new Promise((resolve) => child.once("exit", resolve));
      await browser.send("Browser.close").catch(() => {});
      await Promise.race([gone, wait(5000).then(() => child.kill())]);
      if (!kept) await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => {});
    },
  };
}
