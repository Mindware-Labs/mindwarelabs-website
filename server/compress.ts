import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";

const brotli = promisify(brotliCompress);
const zip = promisify(gzip);
/* Las imágenes y las fuentes ya vienen comprimidas. */
const TEXT = /\.(html|js|css|xml|txt|webmanifest|svg|bin)$/;

/* Deja junto a cada archivo de texto su versión Brotli y gzip. Se hace una vez, al
   compilar, con la compresión máxima: el servidor solo las entrega. */
export async function compress(root: string) {
  const names = (await readdir(root, { recursive: true })).filter((name) => TEXT.test(name));
  const sizes = await Promise.all(names.map(async (name) => {
    const file = join(root, name);
    const content = await readFile(file);
    const params = { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY, [constants.BROTLI_PARAM_SIZE_HINT]: content.length };
    const [br, gz] = await Promise.all([brotli(content, { params }), zip(content, { level: 9 })]);
    await Promise.all([writeFile(`${file}.br`, br), writeFile(`${file}.gz`, gz)]);
    return [content.length, br.length];
  }));
  const total = (index: number) => Math.round(sizes.reduce((sum, size) => sum + size[index], 0) / 1024);
  return { files: names.length, before: total(0), after: total(1) };
}
