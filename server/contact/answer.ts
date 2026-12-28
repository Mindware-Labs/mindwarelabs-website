import { type ContactData, contactFields, contactLimits } from "../../src/lib/contact/types.ts";
import { invalidFields } from "../../src/lib/contact/validate.ts";
import { isLang } from "../../src/lib/detect-lang.ts";
import { deliver } from "./deliver.ts";
import { allowed } from "./limit.ts";

export const CONTACT_PATH = "/api/contact";
/* Sobra para el mensaje más largo. */
export const MAX_BODY = 32_768;

const reply = (status: number, headers?: Record<string, string>) =>
  Response.json({ ok: status === 200 }, { status, headers: { "Cache-Control": "no-store", ...headers } });

/* Solo se atiende al formulario del propio sitio. */
function fromSite({ headers }: Request) {
  const site = headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = headers.get("origin");
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  return !origin || (URL.canParse(origin) && new URL(origin).host === host);
}

/* Lo que ha llegado, limpio. Nada de lo que venga de más se conserva. */
function clean(body: unknown): ContactData | undefined {
  if (typeof body !== "object" || !body) return;
  const given = body as Record<string, unknown>;
  const data = Object.fromEntries(contactFields.map((field) => {
    const value = typeof given[field] === "string" ? given[field].trim() : "";
    /* Un salto de línea en el nombre partiría el asunto. */
    return [field, field === "message" ? value : value.replace(/[\s\p{Cc}]+/gu, " ")];
  })) as ContactData;
  if (data.kind !== "company") data.company = "";
  if (invalidFields(data).length || contactFields.some((field) => data[field].length > contactLimits[field])) return;
  return data;
}

/* Recibe una solicitud. Responde 200 solo si el aviso para el equipo salió. */
export async function answer(request: Request, ip: string): Promise<Response> {
  if (request.method !== "POST") return reply(405, { Allow: "POST" });
  if (!fromSite(request)) return reply(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415);
  const text = await request.text();
  if (text.length > MAX_BODY) return reply(413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply(400);
  }
  const data = clean(body);
  if (!data) return reply(400);
  const { lang } = body as { lang?: string };
  if (!allowed(ip, data.email)) return reply(429);
  return reply(await deliver(data, isLang(lang) ? lang : "en"));
}
