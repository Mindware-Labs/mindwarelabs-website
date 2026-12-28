import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { minify } from "vite";

/* Los guiones que van dentro del HTML no pasan por el empaquetador: se escriben con
   comentarios y sangría. Aquí se quitan. Los datos (`type="…"`) no se tocan. */
export async function shrinkInline(root: string) {
  const pages = (await readdir(root, { recursive: true })).filter((name) => name.endsWith(".html"));
  const known = new Map<string, string>();
  const shrink = async (code: string) => {
    if (!known.has(code)) {
      const { code: short, errors } = await minify("inline.js", code, { module: false });
      if (errors.length) throw new Error(`Guion en el HTML: ${errors[0].message}`);
      known.set(code, short.trim());
    }
    return known.get(code)!;
  };
  await Promise.all(pages.map(async (name) => {
    const file = join(root, name);
    const html = await readFile(file, "utf8");
    const parts = html.split(/(<script>[\s\S]*?<\/script>)/);
    for (let i = 1; i < parts.length; i += 2) parts[i] = `<script>${await shrink(parts[i].slice(8, -9))}</script>`;
    await writeFile(file, parts.join(""));
  }));
}
