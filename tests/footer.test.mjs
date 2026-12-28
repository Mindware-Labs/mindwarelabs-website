import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import sharp from "sharp";
import "./resolve.mjs";
import { projectHref, projectRoutes } from "../lib/projects/routes.ts";

const { messages } = await import("../lib/translations.ts");
const { FAR, grooveOf } = await import("../components/home/footer/name/groove.ts");
const { Lamp } = await import("../components/home/footer/name/lamp.ts");
const { labs, mindware, pathOf, PEN } = await import("../components/home/footer/name/letters.ts");

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const plain = (html) => html.replace(/<!-- -->|<[^>]+>/g, "");
const get = async (path) => (await fetch(new URL(path, base))).text();

for (const lang of ["es", "en"]) {
  test(`el pie cierra la portada y conserva el idioma (${lang})`, async () => {
    const html = await get(`/?lang=${lang}`);
    const footers = html.match(/<footer\b.*?<\/footer>/gs) ?? [];
    assert.equal(footers.length, 1);
    const [footer] = footers;
    assert.ok(html.indexOf(footer) > html.indexOf("</main>"));

    // Las secciones de la cabecera, la privacidad y el regreso al principio. Las redes, que
    // abren aparte, se comprueban en `social.test.mjs`.
    const { footer: { label, top, privacy }, nav, language } = messages[lang];
    const inside = [...footer.matchAll(/<a ([^>]*)>(.*?)<\/a>/gs)].filter(([, attributes]) => !attributes.includes("_blank"));
    const links = inside.map(([, attributes, content]) => [
      attributes.match(/href="([^"]*)"/)[1],
      attributes.match(/aria-label="([^"]*)"/)?.[1] ?? plain(content),
    ]);
    assert.deepEqual(links, [...nav.links.map(({ id, label: name }) => [`#${id}`, name]), [`/privacy?lang=${lang}`, privacy], [`/?lang=${language.to}`, language.name], ["#top", top]]);
    for (const [href] of links) if (href.startsWith("#") && href !== "#top") assert.ok(html.includes(`<section id="${href.slice(1)}"`), href);
    assert.ok(footer.includes(`<nav aria-label="${label}"`));

    // El nombre tallado es un dibujo: se lee en los derechos, con el año en curso.
    assert.ok(plain(footer).includes(`© ${new Date().getFullYear()} Mindware Labs`));
    assert.match(footer, /<div aria-hidden="true"[^>]*><svg/);
    for (const word of [mindware, labs]) assert.ok(footer.includes(`d="${pathOf(word)}"`));
  });
}

test("los artículos conservan su propio pie", async () => {
  const article = await get(projectHref(projectRoutes[0].slug, "es"));
  assert.equal(article.match(/<footer\b/g)?.length, 1);
  assert.ok(!article.includes("data-footer"));
});

test("las letras coinciden con las del logo", async () => {
  const [width, height] = [2113, 771];
  const file = fileURLToPath(new URL("../public/images/logos/logo_transparent_background.png", import.meta.url));
  const logo = await sharp(file).extract({ left: 1087, top: 200, width, height })
    .extractChannel("alpha").raw().toBuffer();
  const groove = grooveOf(width, height, [
    { word: mindware, x: 0, y: 0, scale: 1 },
    { word: labs, x: 0, y: 418, scale: 1 },
  ]);
  let ink = 0;
  let off = 0;
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const real = logo[row * width + column] / 255;
      const away = groove[((height - 1 - row) * width + column) * 3 + 2];
      ink += real;
      off += Math.abs(real - Math.max(0, Math.min(1, (1 - away) * PEN + 0.5)));
    }
  }
  assert.ok(off / ink < 0.01, `se apartan un ${((off / ink) * 100).toFixed(2)} %`);
});

test("el surco sabe a qué distancia y hacia qué lado queda su eje", () => {
  const groove = grooveOf(80, 120, [{ word: { width: 40, strokes: [["line", 40, 30, 40, 90]] }, x: 0, y: 0, scale: 1 }]);
  const at = (x, y) => [...groove.subarray(((119 - y) * 80 + x) * 3).subarray(0, 3)];
  // Medio píxel a la derecha del eje: 0 en el fondo y 1 en el borde.
  assert.ok(at(40, 60)[2] < 0.03);
  const edge = Math.round(PEN);
  const [right, left] = [at(40 + edge, 60), at(39 - edge, 60)];
  for (const [, , away] of [right, left]) assert.ok(Math.abs(away - 1) < 0.05);
  assert.ok(right[0] > 0.95 && left[0] < -0.95);
  assert.ok(Math.abs(right[1]) < 1e-6);
  // Sobre el extremo, el eje queda debajo: las alturas crecen hacia arriba.
  assert.ok(at(40, 20)[1] > 0.4);
  assert.equal(at(2, 60)[2], FAR);
});

const run = (lamp, seconds) => {
  let moving = true;
  for (let step = 0; step < seconds * 60; step++) moving = lamp.step(1 / 60);
  return moving;
};

test("la lámpara llega, sigue al puntero, vuelve y se detiene", () => {
  const lamp = new Lamp();
  assert.equal(lamp.step(1 / 60), false);
  lamp.light();
  // Dos fotogramas con la misma hora no la dejan a medias.
  assert.equal(lamp.step(0), true);
  assert.equal(run(lamp, 2), false);
  assert.deepEqual([lamp.front, lamp.near], [1, 0]);

  lamp.follow(200, 50);
  assert.equal(run(lamp, 3), false);
  assert.deepEqual([lamp.near, lamp.x, lamp.y], [1, 200, 50]);
  lamp.leave(false);
  assert.equal(run(lamp, 4), false);
  assert.equal(lamp.near, 0);

  lamp.snuff();
  assert.equal(run(lamp, 1), false);
  assert.equal(lamp.front, 0);
});

test("un toque breve completa su recorrido antes de volver", () => {
  const lamp = new Lamp();
  lamp.settle();
  lamp.follow(20, 20);
  lamp.leave(true);
  let nearest = 0;
  for (let step = 0; step < 300; step++) {
    lamp.step(1 / 60);
    nearest = Math.max(nearest, lamp.near);
  }
  assert.ok(nearest > 0.85);
  assert.equal(lamp.near, 0);
});
