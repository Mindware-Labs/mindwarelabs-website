import assert from "node:assert/strict";
import { test } from "node:test";

// Ejecutar contra la instancia local en marcha, sin depender de un navegador.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");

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

test("las vistas auxiliares quedan fuera de la propuesta", async () => {
  for (const path of ["/design-system", "/dev", "/fondo"]) {
    const response = await fetch(new URL(path, base), { method: "HEAD", redirect: "manual" });
    assert.equal(response.status, 404, path);
  }
});

test("pósteres, máscara de entrada y geometría del cerebro", async () => {
  // Un `source` ausente no recurre al WebP: la imagen quedaría vacía.
  const html = await (await fetch(base)).text();
  for (const path of ["/media/hero/brain-poster-800.avif", "/media/hero/brain-poster-1280.avif"]) {
    assert.ok(html.includes(path), path);
    const poster = await fetch(new URL(path, base), { method: "HEAD" });
    assert.equal(poster.status, 200, path);
    assert.equal(poster.headers.get("content-type"), "image/avif");
  }
  const mask = await fetch(new URL("/media/hero/brain-depth.webp", base));
  assert.equal(mask.status, 200);
  assert.equal(mask.headers.get("content-type"), "image/webp");
  await mask.body?.cancel();
  const model = await fetch(new URL("/media/hero/brain-points.bin", base));
  assert.equal(model.status, 200);
  const points = new Float32Array(await model.arrayBuffer());
  assert.equal(points.length, 8625 * 3);
  assert.ok(points.every(Number.isFinite));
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

