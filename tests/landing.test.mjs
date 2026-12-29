import assert from "node:assert/strict";
import { test } from "node:test";

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const load = async (path) => {
  const response = await fetch(new URL(path, base));
  return { status: response.status, html: await response.text() };
};
const sections = ["services", "process", "projects", "studio", "faq", "contact"];

for (const lang of ["es", "en"]) {
  test(`la portada en ${lang} trae todas las secciones y sus enlaces funcionan`, async () => {
    const { html } = await load(`/?lang=${lang}`);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, "identificadores repetidos");
    for (const id of sections) assert.ok(ids.includes(id), id);
    const targets = [...html.matchAll(/href="[^"]*#([\w-]+)"/g)].map(([, id]) => id);
    assert.ok(targets.length > 0);
    // `#top` no necesita destino: el navegador lleva al principio.
    for (const id of targets) if (id !== "top") assert.ok(ids.includes(id), `#${id}`);
  });

  test(`la privacidad en ${lang} responde y tiene un título`, async () => {
    const { status, html } = await load(`/privacy?lang=${lang}`);
    assert.equal(status, 200);
    assert.ok(html.includes(`<html lang="${lang}"`));
    assert.equal(html.match(/<h1\b/g)?.length, 1);
  });
}

test("el formulario etiqueta cada campo y ofrece el correo", async () => {
  const { html } = await load("/?lang=es");
  for (const field of ["name", "email", "company", "message"]) {
    assert.ok(html.includes(`for="contact-${field}"`), field);
    assert.ok(html.includes(`id="contact-${field}"`), field);
  }
  assert.ok(html.includes("mailto:labsmindware@gmail.com"));
});

test("cada idioma ofrece el otro y declara las dos direcciones", async () => {
  for (const [lang, other, canonical] of [["es", "en", "https://mindwarelabs.net/?lang=es"], ["en", "es", "https://mindwarelabs.net/"]]) {
    const { html } = await load(`/?lang=${lang}`);
    assert.match(html.match(/<header\b.*?<\/header>/s)[0], new RegExp(`<a href="/\\?lang=${other}" hrefLang="${other}"`, "i"));
    assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1].replace(/net$/, "net/"), canonical);
    for (const name of ["en", "es", "x-default"]) assert.match(html, new RegExp(`hrefLang="${name}"`, "i"));
  }
});

test("hay invitaciones a escribir tras Servicios y tras Proyectos", async () => {
  const { html } = await load("/?lang=es");
  const invites = [...html.matchAll(/data-invite=""/g)].map(({ index }) => index);
  assert.equal(invites.length, 2);
  assert.ok(invites[0] < html.indexOf('<section id="process"') && invites[1] > html.indexOf('<section id="projects"'));
});

test("el póster no lleva un script dentro: haría descargar también la reserva", async () => {
  const { html } = await load("/?lang=es");
  assert.doesNotMatch(html.match(/<picture>.*?<\/picture>/s)[0], /<script/);
});

test("una dirección que no existe responde 404 en su idioma y no se ofrece a buscadores", async () => {
  for (const [lang, title] of [["es", "Esta página no existe."], ["en", "This page doesn’t exist."]]) {
    const { status, html } = await load(`/nada?lang=${lang}`);
    assert.equal(status, 404);
    assert.ok(html.includes(`<html lang="${lang}"`) && html.includes(`${title}</h1>`));
    assert.ok(html.includes(`href="/?lang=${lang}"`));
    // El de un proyecto lo dibuja el navegador: Next.js solo manda la cabecera.
    const project = await load(`/proyectos/nada?lang=${lang}`);
    assert.equal(project.status, 404);
    for (const page of [html, project.html]) {
      assert.match(page, /name="robots" content="noindex/);
      assert.doesNotMatch(page, /rel="canonical"/);
    }
  }
});

test("la primera parada del teclado salta al contenido en todas las páginas", async () => {
  for (const path of ["/?lang=es", "/privacy?lang=es", "/proyectos/fdi?lang=es", "/nada?lang=es"]) {
    const { html } = await load(path);
    assert.match(html.match(/<body.*?(<a\b.*?<\/a>)/s)[1], /href="#content".*Saltar al contenido/, path);
    assert.match(html, /<main id="content" tabindex="-1"/i, path);
  }
});

test("las respuestas llevan las cabeceras de seguridad", async () => {
  for (const path of ["/", "/nada"]) {
    const { headers } = await fetch(new URL(path, base));
    assert.match(headers.get("content-security-policy"), /default-src 'self'.*frame-ancestors 'none'/);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  }
});

test("las formas de respaldo existen", async () => {
  for (const shape of ["loose", "discovery", "design", "development", "delivery"]) {
    const image = await fetch(new URL(`/media/matter/${shape}.webp`, base), { method: "HEAD" });
    assert.equal(image.status, 200, shape);
  }
});

test("el tema se decide antes del contenido y el selector ofrece tres opciones", async () => {
  for (const [lang, names] of [["es", ["Claro", "Oscuro", "Sistema"]], ["en", ["Light", "Dark", "System"]]]) {
    const html = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    const script = html.indexOf("mindware-theme");
    assert.ok(script > 0 && script < html.indexOf("<header"));
    for (const name of names) assert.ok(html.includes(`<span>${name}</span>`), name);
  }
});
