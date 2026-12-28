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
