import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import middleware, { config } from "../middleware.ts";
import { writeOutside } from "../server/outside.ts";

// En Vercel, el middleware responde como el servidor propio.
const ask = (path, headers = {}) => middleware(new Request(`https://sitio.test${path}`, { headers }));
const target = (response) => new URL(response.headers.get("x-middleware-rewrite")).pathname;
const inside = { "sec-fetch-site": "same-origin" };

test("cada dirección lleva a su página compilada", async () => {
  const cases = [["/", {}, "/en/"], ["/", { "accept-language": "es-DO,es;q=0.9" }, "/es/"], ["/?lang=en", { "accept-language": "es" }, "/en/"],
    ["/?lang=es&project=fdi", {}, "/es/muro/fdi/"], ["/proyectos/fdi?lang=es", {}, "/es/proyectos/fdi/"]];
  for (const [path, headers, page] of cases) {
    const response = await ask(path, { ...headers, ...inside });
    assert.equal(target(response), `${page}index.html`);
    assert.ok(existsSync(new URL(`../dist${page}index.html`, import.meta.url)));
    assert.equal(response.headers.get("cache-control"), "private, no-cache");
    assert.match(response.headers.get("vary"), /Accept-Language/);
    assert.equal(target(await ask(path, headers)), `/fuera${page}index.html`);
  }
});

test("la barra final redirige y lo desconocido devuelve 404 en su idioma", async (t) => {
  const moved = await ask("/proyectos/fdi/?lang=es");
  assert.deepEqual([moved.status, moved.headers.get("location")], [308, "/proyectos/fdi?lang=es"]);
  t.mock.method(globalThis, "fetch", async (url) => new Response(new URL(url).pathname));
  for (const path of ["/nada?lang=es", "/es", "/fuera/es"]) {
    const missing = await ask(path, { "accept-language": "es" });
    assert.deepEqual([missing.status, await missing.text()], [404, "/es/404/index.html"]);
  }
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 401 }));
  assert.equal((await ask("/nada")).headers.get("x-middleware-next"), "1");
});

test("los archivos no pasan por el middleware", () => {
  const match = new RegExp(`^${config.matcher[0]}$`);
  for (const path of ["/", "/proyectos/fdi", "/es"]) assert.match(path, match);
  for (const path of ["/_astro/a.js", "/favicon.ico", "/es/index.html", "/fuera/es/index.html", "/_vercel/insights", "/api/contact"]) assert.doesNotMatch(path, match);
});

test("la copia para quien llega de fuera solo añade las dos fuentes", async () => {
  const root = await mkdtemp(join(tmpdir(), "mindware-"));
  try {
    const fonts = readdirSync(new URL("../dist/_astro", import.meta.url)).filter((name) => /-text\..*woff2$/.test(name));
    const html = readFileSync(new URL("../dist/es/index.html", import.meta.url), "utf8");
    await Promise.all(["_astro", "es"].map((name) => mkdir(join(root, name))));
    await Promise.all([...fonts.map((name) => writeFile(join(root, "_astro", name), "")), writeFile(join(root, "es/index.html"), html)]);
    assert.equal(await writeOutside(root), 1);
    const copy = readFileSync(join(root, "fuera/es/index.html"), "utf8");
    assert.equal(copy.match(/<link rel="preload"/g).length, 2);
    assert.equal(copy.replace(/<link rel="preload"[^>]*>/g, ""), html);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
