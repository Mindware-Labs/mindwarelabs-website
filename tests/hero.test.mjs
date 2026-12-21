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

test("máscara de entrada y geometría del cerebro", async () => {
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

