import { existsSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { answer, MAX_BODY } from "./answer.ts";

/* Las claves del archivo `.env`. Lo que ya esté en el entorno manda. */
export function loadKeys() {
  if (existsSync(".env")) process.loadEnvFile(".env");
}

/* Detrás de un proxy propio, la conexión es la suya: la persona va al final de la lista. */
function ipOf({ socket, headers }: IncomingMessage) {
  const direct = socket.remoteAddress ?? "";
  const near = /^(::1|(::ffff:)?127\.)/.test(direct);
  return (near && String(headers["x-forwarded-for"] ?? "").split(",").at(-1)?.trim()) || direct;
}

/* El mismo servicio que `api/contact.ts`, para el servidor de Node y el de desarrollo. */
export async function contact(request: IncomingMessage, response: ServerResponse) {
  try {
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of request) {
      size += (part as Buffer).length;
      if (size > MAX_BODY) return void response.writeHead(413, { Connection: "close" }).end();
      parts.push(part as Buffer);
    }
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) if (value) headers.set(name, String(value));
    const { method = "GET" } = request;
    const body = method === "GET" || method === "HEAD" ? undefined : Buffer.concat(parts).toString("utf8");
    const reply = await answer(new Request("http://site/api/contact", { method, headers, body }), ipOf(request));
    response.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
  } catch {
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
}
