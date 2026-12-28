import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Ejecutar contra la instancia local en marcha, sin depender de un navegador.
/* El modelo no aparece en el HTML: lo pide el guion de la portada. */
const surfaceOf = async (html) => {
  const scripts = [...html.matchAll(/<script [^>]*src="([^"]+)"/g)].map(([, src]) => src);
  const codes = await Promise.all(scripts.map(async (src) => (await fetch(new URL(src, base))).text()));
  return codes.join().match(/\/_astro\/brain-surface\.[\w-]+\.bin/)[0];
};
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:4321");

for (const [path, language, expected, heading] of [
  ["/", "es-DO,en;q=0.9", "es", "Ingeniería"],
  ["/", "es;q=0.3,en-US;q=0.9", "en", "Software"],
  ["/?lang=en", "es", "en", "Software"],
  ["/?lang=es", "en", "es", "Ingeniería"],
  ["/?lang=xx", "es", "es", "Ingeniería"],
  ["/", "fr", "en", "Software"],
]) {
  test(`${path} con ${language} entrega el hero en ${expected}`, async () => {
    const response = await fetch(new URL(path, base), {
      headers: { "Accept-Language": language, "x-mwl-lang": expected === "es" ? "en" : "es" },
      redirect: "manual",
    });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(`<html lang="${expected}"`));
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    const title = html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] ?? "";
    assert.ok(title.includes(heading));
    assert.ok(title.includes(expected === "es" ? "De principio a fin." : "End to end."));
    assert.ok(html.includes("brain-poster"));
  });
}

test("la sección de proyectos llega completa desde el servidor en cada idioma", async () => {
  for (const [lang, heading, first, last] of [
    ["es", "Proyectos,", "Center Quest", "Sistema de solicitudes y reclamos"],
    ["en", "Projects,", "Center Quest", "Requests and claims system"],
  ]) {
    const html = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    const section = html.match(/<section id="projects".*?<\/section>/s)?.[0] ?? "";
    assert.ok(section.match(/<h2\b.*?<\/h2>/s)?.[0].includes(heading));
    const titles = [...section.matchAll(/<h3>(.*?)<\/h3>/g)].map(([, title]) => title);
    assert.equal(titles.length, 5);
    assert.equal(titles[0], first);
    assert.equal(titles[4], last);
    // Los dos sistemas internos se muestran sin nombrar a la empresa.
    assert.doesNotMatch(section, /rig.?hut|plastifar/i);
    for (const name of ["center-quest", "manos-que-ayudan", "fdi", "operaciones", "solicitudes"]) {
      const image = section.match(new RegExp(`srcSet="([^" ]*${name}-web[^" ]*\\.avif)`, "i"))?.[1];
      assert.ok(image, `falta la captura de ${name}`);
      assert.equal((await fetch(new URL(image, base))).headers.get("content-type"), "image/avif");
    }
    assert.equal(section.match(/role="img" aria-label="[^"]+"/g)?.length, 5);
    // Los detalles tienen dirección propia y son accesibles sin JavaScript.
    assert.equal(section.match(/<li [^>]*data-note=/g)?.length, 5);
    assert.equal(section.match(/<a [^>]*target="_blank"[^>]*rel="noopener"/g)?.length, 3);
    assert.doesNotMatch(section, /<dialog|aria-haspopup="dialog"/);
    assert.equal(section.match(/<a [^>]*data-open="\d"/g)?.length, 5);
    // Las flechas del muro están ocultas por ahora: ver `showArrows`.
    assert.doesNotMatch(section, /<button [^>]*data-turn=/);
    // El primer proyecto parte delante, también en la lista de paradas.
    assert.equal(section.match(/aria-pressed="true"/g)?.length, 1);
  }
});

test("el menú lleva a las cuatro secciones, como el pie, y marca Inicio", async () => {
  for (const lang of ["es", "en"]) {
    const html = await (await fetch(new URL(`/?lang=${lang}`, base))).text();
    const nav = html.match(/<header[\s\S]*?<\/header>/)[0].match(/<nav[\s\S]*?<\/nav>/)[0];
    const [toggle] = nav.match(/<button[\s\S]*?<\/button>/);
    const options = nav.match(/<a [\s\S]*?<\/a>/g);
    assert.match(toggle, /aria-expanded="false"/);
    assert.ok(nav.includes(`id="${toggle.match(/aria-controls="([^"]+)"/)[1]}"`));
    const hrefs = (part) => [...part.matchAll(/href="(#[^"]+)"/g)].map(([, href]) => href);
    assert.deepEqual(hrefs(nav), ["#top", "#projects", "#faq", "#contact"]);
    assert.deepEqual(hrefs(html.match(/<footer[\s\S]*?<\/footer>/)[0].match(/<nav[\s\S]*?<\/nav>/)[0]), hrefs(nav));
    assert.deepEqual(options.map((option) => option.includes('aria-current="location"')), [true, false, false, false]);
    for (const option of options) assert.match(option, /<span aria-hidden="true" class="\w+ \w+"/);
  }
});

test("en un teléfono el botón va al final de la pantalla sin cambiar el orden de lectura", async () => {
  const css = readFileSync(new URL("../src/components/hero/phone.module.css", import.meta.url), "utf8");
  const row = (name) => Number(css.match(new RegExp(`\\.hero \\.${name} \\{[^}]*grid-row: (\\d)`))[1]);
  assert.deepEqual(["title", "visual", "lead", "actions"].map(row), [1, 2, 3, 4]);
  // La luz y la composición se aplican en las mismas pantallas.
  const media = css.match(/@media [^{]+/)[0];
  assert.ok(readFileSync(new URL("../src/components/hero/light.module.css", import.meta.url), "utf8").includes(media));
  const html = await (await fetch(new URL("/?lang=es", base))).text();
  const order = ["<h1", "Diseñamos y construimos", "Hablemos de tu proyecto", "brain-poster"].map((part) => html.indexOf(part, html.indexOf("<main")));
  assert.deepEqual(order, order.toSorted((a, b) => a - b));
});

test("WhatsApp y X reciben la misma tarjeta en el HTML inicial de cada idioma", async () => {
  for (const [lang, subject] of [["es", "cerebro"], ["en", "brain"]]) {
    const response = await fetch(new URL(`/?lang=${lang}`, base), {
      headers: { "User-Agent": "WhatsApp/2.24.1.80 A" },
    });
    assert.equal(response.status, 200);
    const head = (await response.text()).split("</head>")[0];
    const tags = [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)"/g)];
    const meta = new Map(tags.map(([, name, value]) => [name, value]));
    assert.equal(tags.filter(([, name]) => name === "og:image").length, 1);
    const url = new URL(meta.get("og:image"));
    assert.equal(url.protocol, "https:");
    assert.equal(url.origin, new URL(meta.get("og:url")).origin);
    assert.equal(meta.get("og:image:width"), "1200");
    assert.equal(meta.get("og:image:height"), "630");
    assert.equal(meta.get("og:image:type"), "image/jpeg");
    assert.ok(meta.get("og:image:alt")?.includes(subject));
    assert.equal(meta.get("twitter:card"), "summary_large_image");
    assert.equal(meta.get("twitter:image"), url.href);
    assert.equal(meta.get("twitter:image:alt"), meta.get("og:image:alt"));

    const image = await fetch(new URL(url.pathname, base));
    assert.equal(image.status, 200);
    assert.equal(image.headers.get("content-type"), "image/jpeg");
    const bytes = new Uint8Array(await image.arrayBuffer());
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff]);
  }
});

test("las vistas auxiliares quedan fuera de la propuesta", async () => {
  for (const path of ["/design-system", "/dev", "/fondo"]) {
    const response = await fetch(new URL(path, base), { method: "HEAD", redirect: "manual" });
    assert.equal(response.status, 404, path);
  }
});

test("pósteres, máscara de entrada y geometría del cerebro", async () => {
  // Un `source` ausente no recurre al WebP: la imagen quedaría vacía.
  const html = await (await fetch(base)).text();
  // Sin huella en el nombre, la caché mostraría un póster de otro color que la escena.
  assert.ok(!html.includes("/media/hero/brain-"), "póster sin huella");
  for (const name of ["brain-poster-960", "brain-poster-1280"]) {
    const path = html.match(new RegExp(`/_astro/${name}\\.[^" ]+\\.avif`))?.[0];
    assert.ok(path, name);
    const poster = await fetch(new URL(path, base), { method: "HEAD" });
    assert.equal(poster.status, 200, path);
    assert.equal(poster.headers.get("content-type"), "image/avif");
  }
  // Con puntero fino, el póster espera: la primera opción es una imagen vacía.
  assert.match(html, /<picture><source data-standby media="\(hover: hover\)[^"]*" srcset="data:image\/gif/i);
  const mask = await fetch(new URL(html.match(/\/_astro\/brain-depth\.[\w-]+\.webp/)[0], base));
  assert.equal(mask.status, 200);
  assert.equal(mask.headers.get("content-type"), "image/webp");
  await mask.body?.cancel();
  const model = await fetch(new URL(await surfaceOf(html), base));
  assert.equal(model.status, 200);
  // Diez bytes por muestra: posición, normal, altura y semilla.
  const surface = await model.arrayBuffer();
  assert.equal(surface.byteLength % 10, 0);
  const count = surface.byteLength / 10;
  assert.ok(count > 10_000 && count < 20_000, `${count} muestras`);
  const heights = new Uint8Array(surface, count * 8, count);
  assert.ok(heights.some((h) => h < 20) && heights.some((h) => h > 235), "faltan surcos o crestas");
});

test("iconos de pestaña, acceso directo e instalación", async () => {
  const html = await (await fetch(base)).text();
  for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png"]) {
    assert.ok(html.includes(`href="${path}`), path);
    const icon = await fetch(new URL(path, base), { method: "HEAD" });
    assert.equal(icon.status, 200, path);
    assert.match(icon.headers.get("content-type"), /^image\//);
  }

  const manifest = await (await fetch(new URL("/manifest.webmanifest", base))).json();
  assert.equal(manifest.name, "Mindware Labs");
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const icon of manifest.icons) {
    const file = await fetch(new URL(icon.src, base));
    assert.equal(file.headers.get("content-type"), "image/png");
    const header = new DataView(await file.arrayBuffer());
    assert.equal(`${header.getUint32(16)}x${header.getUint32(20)}`, icon.sizes);
  }
});

