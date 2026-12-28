import assert from "node:assert/strict";
import { after, test } from "node:test";
import "./resolve.mjs";
import { close, draw as render } from "./render.mjs";

const { SITE_NAME, SOCIAL_PROFILES } = await import("../src/lib/site.ts");
const { isProfile, shownProfiles } = await import("../src/lib/social.ts");
const { messages } = await import("../src/lib/translations.ts");
after(close);

const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:4321");

// Direcciones de ejemplo, solo para la prueba.
const instagram = { network: "instagram", name: "Instagram", url: "https://example.com/instagram" };
const linkedin = { network: "linkedin", name: "LinkedIn", url: "https://example.com/linkedin" };
const without = (profile) => ({ ...profile, url: "" });

const draw = async (profiles, { lang = "es", pending = false } = {}) => (await render("/src/components/footer/social/SocialLinks.astro", {
  profiles, pending, text: messages[lang].footer.social, class: "",
})).replace(/\s*data-astro-source-[\w-]+="[^"]*"/g, "").trim();
const count = (html, pattern) => html.match(pattern)?.length ?? 0;

test("cada red configurada lleva a su perfil", () => {
  assert.deepEqual(SOCIAL_PROFILES.map(({ network }) => network), ["instagram", "linkedin"]);
  for (const { name, url } of SOCIAL_PROFILES) assert.ok(isProfile(url), `${name}: ${url}`);
  assert.deepEqual(SOCIAL_PROFILES.map(({ url }) => new URL(url).hostname), ["www.instagram.com", "www.linkedin.com"]);
});

test("solo vale una dirección segura que lleve a un perfil", () => {
  assert.ok(isProfile("https://example.com/estudio"));
  for (const url of ["", "#", "javascript:void(0)", "estudio", "http://example.com/estudio", "https://www.instagram.com", "https://www.linkedin.com/"]) {
    assert.ok(!isProfile(url), url);
  }
});

test("sin direcciones no se publica nada y en desarrollo se ven sin enlace", async () => {
  const empty = [instagram, linkedin].map(without);
  assert.deepEqual(shownProfiles(empty, false), []);
  assert.equal((await draw(empty)).replace(/<style[\s\S]*?<\/style>/g, "").trim(), "");
  const html = await draw(empty, { pending: true });
  assert.equal(count(html, /data-pending/g), 2);
  assert.equal(count(html, /<svg/g), 2);
  assert.ok(!/<a |href|tabindex|<button/.test(html));
});

test("con una sola dirección se publica solo esa red", async () => {
  const html = await draw([without(instagram), linkedin]);
  assert.equal(count(html, /<li>/g), 1);
  assert.equal(count(html, /<a /g), 1);
  assert.ok(html.includes(`href="${linkedin.url}"`) && !html.includes("Instagram"));
});

for (const [lang, names] of [
  ["es", ["Mindware Labs en Instagram (se abre en otra pestaña)", "Mindware Labs en LinkedIn (se abre en otra pestaña)"]],
  ["en", ["Mindware Labs on Instagram (opens in a new tab)", "Mindware Labs on LinkedIn (opens in a new tab)"]],
]) {
  test(`con las dos, cada enlace dice adónde va y abre aparte (${lang})`, async () => {
    const html = await draw([instagram, linkedin], { lang });
    const links = [...html.matchAll(/<a ([^>]*)>/g)].map(([, attributes]) => (name) => attributes.match(new RegExp(`${name}="([^"]*)"`))?.[1]);
    assert.deepEqual(links.map((read) => read("href")), [instagram.url, linkedin.url]);
    assert.deepEqual(links.map((read) => read("aria-label")), names);
    for (const read of links) {
      assert.equal(read("target"), "_blank");
      assert.equal(read("rel"), "noopener noreferrer");
    }
    // El dibujo es mudo: el nombre lo da el enlace.
    assert.equal(count(html, /<svg [^>]*aria-hidden="true"/g), 2);
    assert.ok(names.every((name) => name.startsWith(SITE_NAME)));
    assert.ok(!html.includes("data-pending"));
    assert.ok(html.includes(`<ul aria-label="${messages[lang].footer.social.label}"`));
  });
}

test("la portada enseña las redes que tocan", async () => {
  const html = await (await fetch(new URL("/?lang=es", base))).text();
  const footer = html.match(/<footer\b.*?<\/footer>/s)[0];
  const pending = count(footer, /data-pending/g);
  const ready = SOCIAL_PROFILES.filter(({ url }) => isProfile(url));
  // En desarrollo se ven también las que esperan. Publicada, ninguna.
  assert.ok(pending === 0 || pending === SOCIAL_PROFILES.length - ready.length);
  assert.equal(count(footer, /target="_blank"/g), ready.length);
  for (const { url } of ready) assert.ok(footer.includes(`href="${url}"`));
});
