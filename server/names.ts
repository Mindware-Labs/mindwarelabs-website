import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { relative } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SIGNS = `${LETTERS}0123456789`;
const taken = new Map<string, string>();

/* Nombre de una clase de CSS Modules en la compilación: cinco signos en lugar de
   `_titleLine_1d9xg_172`. Los estilos van dentro del HTML y cada clase se repite en
   las etiquetas, así que el nombre largo se paga en cada visita. Sale del archivo y
   de la clase: es el mismo en todos los equipos y en las dos pasadas de Vite. */
export function shortName(name: string, file: string) {
  const origin = `${relative(root, file.split("?")[0]).replaceAll("\\", "/")}#${name}`;
  const hash = createHash("sha256").update(origin).digest();
  const short = LETTERS[hash[0] % LETTERS.length] + [...hash.subarray(1, 5)].map((byte) => SIGNS[byte % SIGNS.length]).join("");
  const owner = taken.get(short);
  if (owner && owner !== origin) throw new Error(`${origin} y ${owner} reciben la misma clase: ${short}`);
  taken.set(short, origin);
  return short;
}
