import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import handler from "../api/contact.ts";
import { confirmation, greetable, notice } from "../server/contact/emails.ts";
import { allowed } from "../server/contact/limit.ts";

// El servicio de contacto, con Resend simulado: ninguna prueba envía correos.
const base = new URL(process.env.HERO_URL ?? "http://127.0.0.1:3000");
const real = globalThis.fetch;
let people = 0;
const person = (more) => ({ kind: "company", name: "Ana", company: "Ejemplo", email: `ana${++people}@correo.com`, message: "Una <b>idea</b>", lang: "es", ...more });
const post = (body, headers = {}) => handler.fetch(new Request("https://sitio.test/api/contact", {
  method: "POST", headers: { "content-type": "application/json", "sec-fetch-site": "same-origin", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
}));

let sent;
let answers;
beforeEach((context) => {
  Object.assign(process.env, { RESEND_API_KEY: "clave-de-prueba", CONTACT_FROM: "Sitio <web@sitio.test>", CONTACT_TO: "equipo@sitio.test" });
  sent = [];
  answers = [];
  context.mock?.method(console, "error", () => {});
  globalThis.fetch = async (url, init) => {
    assert.equal(url, "https://api.resend.com/emails");
    sent.push({ ...JSON.parse(init.body), once: init.headers["Idempotency-Key"] });
    return Response.json({ name: "motivo" }, { status: answers.shift() ?? 200 });
  };
});

test("una solicitud son dos correos: el del equipo y la confirmación", async () => {
  const data = person();
  assert.equal((await post(data)).status, 200);
  const [team, client] = sent;
  assert.deepEqual([team.to, team.reply_to], ["equipo@sitio.test", data.email]);
  assert.equal(team.subject, "Nueva solicitud de Ana, de Ejemplo");
  assert.ok(team.html.includes("Una &lt;b&gt;idea&lt;/b&gt;") && !team.html.includes("<b>idea"));
  assert.ok(team.text.includes(data.message));
  assert.deepEqual([client.to, client.reply_to, client.subject], [data.email, "equipo@sitio.test", "Recibimos tu solicitud"]);
  assert.ok(client.text.startsWith("Hola, Ana:") && !client.html.includes("idea"));
  // Las imágenes viajan dentro: ninguna depende de que el sitio esté publicado.
  for (const { html, attachments } of sent) {
    assert.deepEqual([...html.matchAll(/<img src="([^"]+)"/g)].map(([, src]) => src), attachments.map((image) => `cid:${image.content_id}`));
    for (const { content } of attachments) assert.ok(content.length > 1000);
  }
  await post({ ...data, lang: "en" });
  assert.equal(sent[3].subject, "We received your request");
  await post(data);
  assert.equal(sent[4].once, team.once, "repetir la misma solicitud no la duplica");
});

test("manda el aviso al equipo: sin él no se confirma nada", async (context) => {
  const { mock } = context.mock.method(console, "error", () => {});
  answers = [500];
  assert.equal((await post(person())).status, 502);
  assert.equal(sent.length, 1);
  answers = [200, 422];
  assert.equal((await post(person())).status, 200, "la solicitud ya está recibida");
  delete process.env.RESEND_API_KEY;
  assert.equal((await post(person())).status, 503);
  for (const { arguments: [line] } of mock.calls) assert.ok(!/correo\.com|Ana|clave/.test(line), line);
});

test("solo pasa lo que envía el formulario", async () => {
  assert.equal((await handler.fetch(new Request("https://sitio.test/api/contact"))).status, 405);
  assert.equal((await post(person(), { "sec-fetch-site": "cross-site" })).status, 403);
  assert.equal((await post(person(), { "content-type": "text/plain" })).status, 415);
  for (const body of ["{", "null", "[]", person({ email: "ana@" }), person({ company: "" }), person({ name: "a".repeat(81) }), person({ message: 4 })]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await post("a".repeat(40_000))).status, 413);
  assert.equal(sent.length, 0);
  await post(person({ name: "Ana\r\nBcc: otro@correo.com", company: "Uno\nDos" }));
  assert.ok(!/[\r\n]/.test(sent[0].subject));
});

test("los envíos repetidos se frenan y vuelven a pasar con el tiempo", () => {
  for (let time = 0; time < 3; time++) assert.ok(allowed("", "a@b.co", time));
  assert.ok(!allowed("", "A@b.co", 4));
  assert.ok(allowed("", "a@b.co", 700_000));
  for (let index = 0; index < 6; index++) assert.ok(allowed("10.0.0.1", `p${index}@b.co`, 0));
  assert.ok(!allowed("10.0.0.1", "otra@b.co", 1));
});

test("la confirmación no sirve para mandar publicidad a otra persona", () => {
  for (const name of ["Ana María", "José Núñez-Díaz", "O’Neill", "J. Pérez"]) assert.equal(greetable(name), name);
  for (const name of ["Gana en premio.com", "http://sitio", "Llama al 555"]) {
    assert.equal(greetable(name), "");
    assert.ok(!confirmation(person({ name }), "es").html.includes(name));
  }
  assert.ok(!notice(person({ name: "<img src=x>" })).html.includes("<img src=x"));
});

test("el servidor propio atiende la misma dirección", async () => {
  const send = (init) => real(new URL("/api/contact", base), init);
  assert.equal((await send()).status, 405);
  assert.equal((await send({ method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).status, 400);
});
