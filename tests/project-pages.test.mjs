import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "../lib/projects/en.ts";
import { es } from "../lib/projects/es.ts";
import { projectHref, projectRoutes } from "../lib/projects/routes.ts";

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const projectsMessages = { en, es };

for (const lang of ["es", "en"]) {
  test(`el muro y los cinco artículos comparten proyecto, enlaces e idioma (${lang})`, async () => {
    const home = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    const count = projectRoutes.length;
    for (const [index, { key, slug, url }] of projectRoutes.entries()) {
      const { title, headline, chapters } = projectsMessages[lang].items[key];
      const path = projectHref(slug, lang);
      assert.ok(home.includes(`href="${path}"`));
      const response = await fetch(new URL(path, base), { headers: { "User-Agent": "Twitterbot" } });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`<html lang="${lang}"`));
      assert.ok(html.includes(`<h1>${title}</h1>`));
      assert.equal(html.match(/<h1\b/g)?.length, 1);
      assert.ok(html.includes(`<h2>${headline}</h2>`));
      assert.ok(html.includes(`rel="canonical" href="https://mindwarelabs.net/proyectos/${slug}${lang === "es" ? "?lang=es" : ""}"`));
      assert.doesNotMatch(html, /<dialog/i);
      assert.equal(html.match(/<details\b/g)?.length ?? 0, url ? 0 : key === "requests" ? 12 : 10);
      for (const [name] of chapters) {
        assert.ok(html.includes(url ? `<h3>${name}</h3>` : `<summary>${name}`), name);
      }
      if (url) assert.ok(html.includes(`href="${url}"`));
      else assert.doesNotMatch(html, /target="_blank"/);
      for (const offset of [-1, 1]) {
        const neighbor = projectRoutes[(index + offset + count) % count];
        const rel = offset < 0 ? "prev" : "next";
        for (const nav of ["header", "footer"]) {
          const links = html.match(new RegExp(`<${nav}\\b.*?</${nav}>`, "s"))?.[0] ?? "";
          const link = links.match(new RegExp(`<a [^>]*rel="${rel}"[^>]*>`))?.[0] ?? "";
          assert.ok(link.includes(`href="${projectHref(neighbor.slug, lang)}"`), `${nav} · ${rel}`);
        }
      }
      const back = `/?lang=${lang}&project=${slug}#projects`;
      assert.ok(html.includes(`href="${back.replace("&", "&amp;")}"`));
      const wall = await (await fetch(new URL(back, base))).text();
      assert.match(wall, new RegExp(`data-panel="${index}"[^>]*data-active`));
      assert.match(wall, new RegExp(`data-stop="${index}"[^>]*data-active`));
    }
  });
}

test("el mapa incluye todos los proyectos y se rechazan rutas desconocidas", async () => {
  const sitemap = await (await fetch(new URL("/sitemap.xml", base))).text();
  for (const { slug } of projectRoutes) assert.ok(sitemap.includes(`/proyectos/${slug}</loc>`));
  const missing = await fetch(new URL("/proyectos/otro", base), { headers: { "User-Agent": "Twitterbot" } });
  assert.equal(missing.status, 404);
});
