import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, sep } from "node:path";
import { CONTACT_PATH } from "./contact/answer.ts";
import { contact } from "./contact/node.ts";
import { comesFromOutside, negotiate, VARY } from "./negotiate.ts";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".avif": "image/avif", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".bin": "application/octet-stream",
};

type Body = { content: Buffer; tag: string };
type Entry = { type: string; bodies: Partial<Record<"br" | "gzip" | "identity", Body>> };

const encodings = { ".br": "br", ".gz": "gzip" } as const;

/* Todo lo publicado, en memoria: son unos pocos megabytes y ninguna petición toca el
   disco ni puede salir de la carpeta. */
async function load(root: string) {
  const files = new Map<string, Entry>();
  const names = (await readdir(root, { recursive: true, withFileTypes: true })).filter((file) => file.isFile());
  await Promise.all(names.map(async ({ parentPath, name }) => {
    const encoding = encodings[extname(name) as keyof typeof encodings];
    const plain = encoding ? name.slice(0, -3) : name;
    const path = `/${join(parentPath, plain).slice(root.length).split(sep).filter(Boolean).join("/")}`;
    const content = await readFile(join(parentPath, name));
    const entry = files.get(path) ?? { type: TYPES[extname(plain)] ?? "application/octet-stream", bodies: {} };
    files.set(path, entry);
    entry.bodies[encoding ?? "identity"] = { content, tag: `"${createHash("sha256").update(content).digest("base64url").slice(0, 20)}"` };
  }));
  return files;
}

const FOREVER = "public, max-age=31536000, immutable";
const DAY = "public, max-age=86400";
/* Se guarda, pero siempre se pregunta si ha cambiado. A diferencia de `no-store`,
   Atrás recupera la página tal como quedó. */
const ASK = "private, no-cache";

/* Sirve la carpeta compilada con las direcciones públicas del sitio. */
export async function site(root: string) {
  const files = await load(root);
  const fonts = [...files.keys()].filter((path) => /\/(geist|newsreader)-latin-(italic-)?text\.[^/]*woff2$/.test(path));
  const early = fonts.map((path) => `<${path}>; rel=preload; as=font; type="font/woff2"; crossorigin`).join(", ");

  const send = (request: IncomingMessage, response: ServerResponse, entry: Entry, status: number, headers: Record<string, string>) => {
    const accepts = String(request.headers["accept-encoding"] ?? "");
    const encoding = (["br", "gzip"] as const).find((name) => entry.bodies[name] && new RegExp(`\\b${name}\\b(?!\\s*;\\s*q=0(\\.0*)?\\s*(,|$))`).test(accepts));
    const { content, tag } = entry.bodies[encoding ?? "identity"]!;
    const common = { ...headers, ETag: tag, "X-Content-Type-Options": "nosniff", ...(encoding && { "Content-Encoding": encoding }) };
    if (status === 200 && request.headers["if-none-match"]?.includes(tag)) return response.writeHead(304, common).end();
    response.writeHead(status, { ...common, "Content-Type": entry.type, "Content-Length": content.length });
    response.end(request.method === "HEAD" ? undefined : content);
  };

  return (request: IncomingMessage, response: ServerResponse) => {
    if (request.url?.split("?")[0] === CONTACT_PATH) return void contact(request, response);
    if (request.method !== "GET" && request.method !== "HEAD") return response.writeHead(405, { Allow: "GET, HEAD" }).end();
    const target = request.url ?? "/";
    /* `//otro` se leería como otro servidor. */
    const url = URL.canParse(`http://site${target}`) ? new URL(`http://site${target}`) : new URL("http://site/404");
    const file = files.get(url.pathname);
    /* Las páginas compiladas solo salen por su dirección pública. En la raíz puede
       haber otras, como la que verifica el sitio en Google. */
    if (file && (!file.type.startsWith("text/html") || /^\/(?!404)[^/]+\.html$/.test(url.pathname))) {
      return send(request, response, file, 200, { "Cache-Control": url.pathname.startsWith("/_astro/") ? FOREVER : DAY, Vary: "Accept-Encoding" });
    }

    const answer = negotiate(url, request.headers["accept-language"]);
    if (answer.kind === "redirect") return response.writeHead(308, { Location: answer.location }).end();
    const headers = { "Cache-Control": ASK, Vary: VARY, "Content-Language": answer.lang };
    if (answer.kind === "missing") {
      const page = files.get(`/${answer.lang}/404.html`) ?? files.get(`/${answer.lang}/404/index.html`) ?? files.get("/404.html")!;
      return send(request, response, page, 404, headers);
    }
    const page = files.get(`${answer.path}index.html`)!;
    return send(request, response, page, 200, comesFromOutside(request.headers) ? { ...headers, Link: early } : headers);
  };
}
