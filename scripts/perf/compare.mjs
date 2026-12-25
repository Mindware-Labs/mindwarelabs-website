/* Compara dos mediciones de `measure.mjs`, hechas en las mismas condiciones.

     node scripts/perf/compare.mjs antes.json despues.json lcp,fps,total

   La lista es opcional: solo muestra los datos cuyo nombre contiene alguna de
   esas palabras. */

import { readFileSync } from "node:fs";

const [before, after, words = ""] = process.argv.slice(2);
if (!after) throw new Error("Faltan los dos archivos: antes.json y despues.json.");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const [a, b] = [read(before), read(after)];
const setup = ["path", "device", "cpu", "network", "still", "primed", "chrome", "renderer"];
const of = (run, key) => run[key] ?? "ninguna";
for (const key of setup) if (of(a, key) !== of(b, key)) console.warn(`Condiciones distintas en ${key}: ${of(a, key)} y ${of(b, key)}.`);

/* Cada número, con el camino que lleva hasta él. */
function flat(value, path = []) {
  if (typeof value === "number") return [[path.join("."), value]];
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([key, inner]) => setup.includes(key) ? [] : flat(inner, [...path, key]));
}

const later = new Map(flat(b));
const wanted = words.split(",").filter(Boolean);
const show = (value) => value.toLocaleString("es", { maximumFractionDigits: 2 });
console.log("| Dato | Antes | Después | Cambio |\n|---|---:|---:|---:|");
for (const [name, value] of flat(a)) {
  if (!later.has(name) || (wanted.length && !wanted.some((word) => name.includes(word)))) continue;
  const now = later.get(name);
  const change = value ? `${show(100 * (now / value - 1))} %` : "—";
  console.log(`| ${name} | ${show(value)} | ${show(now)} | ${change} |`);
}
