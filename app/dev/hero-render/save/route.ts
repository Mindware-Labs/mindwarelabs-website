import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";

/* Solo en desarrollo: el banco de render (/dev/hero-render) guarda
   aquí los videos, pósters y fotogramas de control que hornea en el
   navegador. En un build de producción responde 404. */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  /* Solo desde el propio banco: así otra página abierta en el navegador (o
     alguien en la red local, porque `next dev` escucha en todas las
     interfaces) no puede sobrescribir los videos del hero. */
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  const name = request.nextUrl.searchParams.get("name") ?? "";
  if (!/^(frames\/)?[a-z0-9-]+\.(mp4|webp|png|jpg)$/.test(name)) {
    return Response.json({ error: "bad name" }, { status: 400 });
  }
  /* Los fotogramas de control no se publican: van fuera de public/. */
  const file = name.startsWith("frames/")
    ? path.join(process.cwd(), ".hero-render", name)
    : path.join(process.cwd(), "public", "media", "hero", name);
  await mkdir(path.dirname(file), { recursive: true });
  const data = Buffer.from(await request.arrayBuffer());
  await writeFile(file, data);
  return Response.json({ ok: true, name, bytes: data.length });
}
