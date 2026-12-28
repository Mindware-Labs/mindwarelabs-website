import { createHash } from "node:crypto";
import type { ContactData } from "../../src/lib/contact/types.ts";
import type { Lang } from "../../src/lib/detect-lang.ts";
import { CONTACT_EMAIL } from "../../src/lib/site.ts";
import { confirmation, type Content, notice } from "./emails.ts";

const RESEND = "https://api.resend.com/emails";
const PATIENCE = 8000;

type Email = Content & { from: string; to: string; reply_to: string };

/* La clave sale del propio correo: un reintento no manda dos veces el mismo. */
async function send(email: Email, apiKey: string) {
  const body = JSON.stringify(email);
  const once = createHash("sha256").update(body).digest("hex");
  const response = await fetch(RESEND, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "User-Agent": "contact-form/1.0", "Idempotency-Key": once },
    body,
    signal: AbortSignal.timeout(PATIENCE),
  });
  if (response.ok) return;
  const { name } = await response.json().catch(() => ({})) as { name?: string };
  throw new Error(`${response.status} ${name ?? ""}`.trim());
}

/* Al registro va solo el motivo, nunca lo que escribió la persona. */
const report = (what: string, error: unknown) => console.error(`[contacto] ${what}: ${error instanceof Error ? error.message : "error"}`);

/* Dos correos: el aviso para el equipo y la confirmación para quien escribe. Manda el
   primero. Si falla la confirmación, la solicitud ya está recibida y no se pide
   repetirla. */
export async function deliver(data: ContactData, lang: Lang): Promise<200 | 502 | 503> {
  const { RESEND_API_KEY: apiKey, CONTACT_FROM: from, CONTACT_TO: team = CONTACT_EMAIL } = process.env;
  if (!apiKey || !from) {
    report("configuración", new Error("faltan RESEND_API_KEY o CONTACT_FROM"));
    return 503;
  }
  try {
    await send({ from, to: team || CONTACT_EMAIL, reply_to: data.email, ...notice(data) }, apiKey);
  } catch (error) {
    report("aviso", error);
    return 502;
  }
  try {
    await send({ from, to: data.email, reply_to: team || CONTACT_EMAIL, ...confirmation(data, lang) }, apiKey);
  } catch (error) {
    report("confirmación", error);
  }
  return 200;
}
