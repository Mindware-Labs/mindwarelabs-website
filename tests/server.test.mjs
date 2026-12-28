import assert from "node:assert/strict";
import { request } from "node:http";
import { test } from "node:test";
import "./resolve.mjs";

// Lo que en Next.js hacía el marco y aquí hace `server/`: elegir la variante
// compilada, las cabeceras y las respuestas que no son una página.
const { negotiate } = await import("../server/negotiate.ts");
const { projectRoutes } = await import("../src/lib/projects/routes.ts");
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:4321");
const get = (path, headers = {}, options = {}) => fetch(new URL(path, base), { headers, redirect: "manual", ...options });
const pageOf = (path, accept) => negotiate(new URL(`http://site${path}`), accept);

/* Sin que `fetch` arregle antes la dirección. */
const raw = (path, headers = {}) => new Promise((resolve, reject) => {
  request({ host: base.hostname, port: base.port, path, headers }, (response) => {
    const parts = [];
    response.on("data", (part) => parts.push(part)).on("end", () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(parts) }));
  }).on("error", reject).end();
});

test("cada dirección pública elige su página compilada", () => {
  for (const [path, accept, expected] of [
    ["/", "es-DO,en;q=0.9", "/es/"], ["/", undefined, "/en/"], ["/?lang=es", "en", "/es/"], ["/?lang=xx", "es", "/es/"],
    ["/?lang=en&project=fdi", "es", "/en/muro/fdi/"], ["/?lang=es&project=otro", "en", "/es/"], ["/?project=fdi&project=fdi", "es", "/es/"],
    ["/proyectos/fdi", "es", "/es/proyectos/fdi/"], ["/proyectos/fdi?lang=en", "es", "/en/proyectos/fdi/"],
  ]) assert.deepEqual([pageOf(path, accept).kind, pageOf(path, accept).path], ["page", expected], path);
  for (const path of ["/es", "/es/muro/fdi", "/proyectos", "/proyectos/otro", "/proyectos/fdi/mas", "/404x"]) assert.equal(pageOf(path, "es").kind, "missing", path);
});

test("todas las variantes existen y dicen su idioma", async () => {
  for (const lang of ["es", "en"]) {
    for (const path of ["/", ...projectRoutes.flatMap(({ slug }) => [`/proyectos/${slug}`, `/?project=${slug}`])]) {
      const response = await get(`${path}${path.includes("?") ? "&" : "?"}lang=${lang}`);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get("content-language"), lang);
      assert.match(await response.text(), new RegExp(`<html lang="${lang}"`));
    }
  }
});

test("las páginas internas no tienen dirección propia y la barra final redirige sin salir del sitio", async () => {
  for (const path of ["/es", "/es/index.html", "/en/proyectos/fdi", "/404.html", "/es/404/index.html"]) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), /<meta name="robots" content="noindex/);
  }
  assert.deepEqual([(await get("/es/")).status, (await get("/es/")).headers.get("location")], [308, "/es"]);
  assert.equal((await get("/proyectos/fdi/?lang=es")).headers.get("location"), "/proyectos/fdi?lang=es");
  for (const path of ["//evil.com/", "///evil.com//"]) assert.equal((await raw(path)).headers.location, "/evil.com/".slice(0, -1), path);
});

test("no se puede salir de la carpeta ni escribir", async () => {
  for (const path of ["/../package.json", "/%2e%2e/package.json", "/_astro/..%2f..%2fpackage.json", "/..\\package.json", "/%"]) assert.equal((await raw(path)).status, 404, path);
  assert.equal((await get("/", {}, { method: "POST" })).status, 405);
});

test("lo compilado se guarda para siempre y las páginas se comprueban en cada visita", async () => {
  const page = await get("/?lang=es", { "Accept-Encoding": "identity" });
  assert.equal(page.headers.get("cache-control"), "private, no-cache", "`no-store` impediría que Atrás recupere la página");
  for (const name of ["Accept-Language", "Sec-Fetch-Site", "Sec-Purpose"]) assert.ok(page.headers.get("vary").includes(name));
  const again = await get("/?lang=es", { "Accept-Encoding": "identity", "If-None-Match": page.headers.get("etag") });
  assert.equal(again.status, 304);
  const files = [...new Set((await page.text()).match(/\/_astro\/[\w.@-]+/g))];
  assert.ok(files.length > 30);
  for (const file of files) {
    const { status, headers } = await get(file, {}, { method: "HEAD" });
    assert.equal(status, 200, file);
    assert.match(headers.get("cache-control"), /immutable/);
  }
});

test("el texto llega comprimido y las imágenes no se vuelven a comprimir", async () => {
  const sizes = {};
  for (const name of ["identity", "gzip", "br"]) {
    const { headers, body } = await raw("/?lang=es", { "Accept-Encoding": name });
    assert.equal(headers["content-encoding"], name === "identity" ? undefined : name);
    sizes[name] = body.length;
  }
  assert.ok(sizes.br < sizes.gzip && sizes.gzip < sizes.identity / 3);
  assert.equal((await raw("/?lang=es", { "Accept-Encoding": "gzip, br;q=0" })).headers["content-encoding"], "gzip");
  assert.equal((await raw("/icon.png", { "Accept-Encoding": "br" })).headers["content-encoding"], undefined);
});

test("la portada trae un solo guion y los artículos, ninguno descargable", async () => {
  const scripts = (html) => [...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(([, src]) => src);
  const home = await (await get("/?lang=es")).text();
  const [main, ...others] = scripts(home);
  assert.deepEqual(others, []);
  for (const { slug } of projectRoutes) assert.deepEqual(scripts(await (await get(`/proyectos/${slug}?lang=es`)).text()), []);
  /* Ni marcos de interfaz ni bibliotecas 3D, tampoco en lo que se pide después. */
  const seen = new Set();
  const pending = [main];
  while (pending.length) {
    const path = pending.pop();
    if (seen.has(path)) continue;
    seen.add(path);
    const code = await (await get(path)).text();
    assert.doesNotMatch(code, /react|__NEXT|THREE\.|astro-island/i, path);
    for (const [name] of code.matchAll(/[\w.-]+\.js(?=["'`])/g)) pending.push(`/_astro/${name}`);
  }
  assert.ok(seen.size >= 8, [...seen].join());
  assert.doesNotMatch(home, /astro-island|client:load|__next|self\.__next_f/);
});
