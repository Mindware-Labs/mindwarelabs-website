import assert from "node:assert/strict";
import { test } from "node:test";

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const slugs = ["quality-operations", "property-portal", "support-center", "corporate-site"];
const load = async (path) => {
  const response = await fetch(new URL(path, base));
  return { status: response.status, html: await response.text() };
};

for (const [lang, heading, note] of [
  ["es", "El problema", "No es una captura"],
  ["en", "The problem", "Not a screenshot"],
]) {
  test(`la portada en ${lang} enlaza los cuatro proyectos y conserva el idioma`, async () => {
    const { html } = await load(`/?lang=${lang}`);
    for (const slug of slugs) assert.ok(html.includes(`href="/projects/${slug}?lang=${lang}"`), slug);
  });

  test(`cada proyecto en ${lang} tiene su página`, async () => {
    for (const slug of slugs) {
      const { status, html } = await load(`/projects/${slug}?lang=${lang}`);
      assert.equal(status, 200, slug);
      assert.ok(html.includes(`<html lang="${lang}"`));
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.ok(html.includes(heading) && html.includes(note));
      assert.ok(html.includes(`<link rel="canonical" href="https://mindwarelabs.net/projects/${slug}"`));
      assert.equal(html.match(/property="og:image"/g)?.length, 1);
    }
  });
}

test("sin ?lang los enlaces quedan limpios y un proyecto inexistente da 404", async () => {
  assert.ok((await load("/")).html.includes(`href="/projects/${slugs[0]}"`));
  assert.equal((await load("/projects/unknown")).status, 404);
});
