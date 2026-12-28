import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/* Solo en Vercel. `site.ts` adelanta las fuentes con una cabecera, pero el middleware
   se empaqueta aparte y no conoce la huella de sus nombres. Aquí se deja en `fuera/`
   una copia de cada página con las fuentes adelantadas en el HTML. `middleware.ts` la
   entrega a quien llega de fuera y, dentro del sitio, la original. */
export async function writeOutside(root: string) {
  const files = await readdir(join(root, "_astro"));
  const early = files.filter((name) => /^(geist|newsreader)-latin-(italic-)?text\..*woff2$/.test(name))
    .map((name) => `<link rel="preload" href="/_astro/${name}" as="font" type="font/woff2" crossorigin>`);
  if (early.length !== 2) throw new Error(`Se esperaban dos fuentes de entrada y hay ${early.length}.`);
  const pages = (await readdir(root, { recursive: true })).map((name) => name.replaceAll("\\", "/"))
    .filter((name) => /^(es|en)\/.*index\.html$/.test(name) && !name.includes("/404/"));
  await Promise.all(pages.map(async (name) => {
    const html = await readFile(join(root, name), "utf8");
    const target = join(root, "fuera", name);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html.replace(/<meta name="viewport"[^>]*>/, (tag) => tag + early.join("")));
  }));
  return pages.length;
}
