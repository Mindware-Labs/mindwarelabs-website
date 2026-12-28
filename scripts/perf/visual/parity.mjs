/* node scripts/perf/visual/parity.mjs <origen A> <origen B> [--device desktop]
   Compara dos versiones de la página elemento a elemento: etiquetas, textos,
   medidas y estilos calculados, también los de `::before` y `::after`. Encuentra
   la regla que ha cambiado, donde una captura solo dice que algo es distinto. */

import { launch } from "../chrome.mjs";
import { prepare, visit } from "../page.mjs";

const [before, after, ...rest] = process.argv.slice(2);
const option = (name, fallback) => rest.includes(`--${name}`) ? rest[rest.indexOf(`--${name}`) + 1] : fallback;
const paths = option("paths", "/?lang=es,/?lang=en,/proyectos/fdi?lang=es,/proyectos/llamadas-y-tickets?lang=en,/?lang=es&project=fdi").split(",");

/* Los nombres de clase, de fuente y de archivo llevan huellas distintas. */
function survey() {
  const clean = (value) => value.replace(/url\([^)]*\)/g, "url()").replace(/[\w-]*(connect|chipFire)[\w-]*/g, "$1");
  const skip = /^(animation|view-timeline|scroll-timeline|timeline|--)/;
  /* Next deja un `<div hidden>` vacío para lo que llega por partes. */
  const counts = (child) => !/^(SCRIPT|STYLE|TEMPLATE|LINK|META|NEXT-ROUTE-ANNOUNCER)$/.test(child.nodeName) && !(child.parentNode === document.body && child.hidden);
  const rows = [];
  const styleOf = (node, pseudo) => {
    const style = getComputedStyle(node, pseudo);
    if (pseudo && style.content === "none") return null;
    return Object.fromEntries([...style].filter((name) => !skip.test(name)).map((name) => [name, clean(style.getPropertyValue(name))]));
  };
  const walk = (node, path) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    const own = [...node.childNodes].filter(({ nodeType }) => nodeType === 3).map(({ data }) => data).join("").trim();
    const attributes = Object.fromEntries([...node.attributes].filter(({ name }) => !/^(class|src|srcset|style|id|href)$/.test(name)).map(({ name, value }) => [name, value]));
    rows.push({ path, own, box: [x, y + scrollY, width, height].map((n) => Math.round(n * 100) / 100), attributes, style: styleOf(node), before: styleOf(node, "::before"), after: styleOf(node, "::after") });
    [...node.children].filter(counts).forEach((child, i) => walk(child, `${path}>${child.nodeName.toLowerCase()}${child.id ? `#${child.id}` : `:${i}`}`));
  };
  walk(document.body, "body");
  return rows;
}

const chrome = await launch();
async function read(origin, path) {
  const page = await chrome.open();
  await prepare(page, { device: option("device", "desktop"), still: true });
  const problems = [];
  page.on("Runtime.exceptionThrown", ({ exceptionDetails }) => problems.push(exceptionDetails.exception?.description ?? exceptionDetails.text));
  page.on("Runtime.consoleAPICalled", ({ type, args }) => { if (/error|warn/.test(type)) problems.push(`${type}: ${args.map(({ value }) => value).join(" ")}`); });
  page.on("Network.responseReceived", ({ response }) => { if (response.status >= 400) problems.push(`${response.status} ${response.url}`); });
  await visit(page, origin + path, 2.5);
  const rows = await page.run(survey);
  await page.close();
  return { rows, problems };
}

let total = 0;
/* Sin movimiento no hay nada que cronometrar: las páginas se leen a la vez. */
const pairs = await Promise.all(paths.map((path) => Promise.all([read(before, path), read(after, path)])));
for (const [i, path] of paths.entries()) {
  const [a, b] = pairs[i];
  console.log(`\n${path}: ${a.rows.length} y ${b.rows.length} elementos`);
  for (const [name, { problems }] of [["A", a], ["B", b]]) for (const problem of problems) console.log(`  aviso ${name}: ${problem}`);
  const known = new Map(b.rows.map((row) => [row.path, row]));
  const seen = new Map();
  const note = (what, where) => { total++; seen.set(what, [...(seen.get(what) ?? []), where]); };
  for (const row of a.rows) {
    const other = known.get(row.path);
    known.delete(row.path);
    if (!other) { note("falta en B", row.path); continue; }
    if (row.own !== other.own) note(`texto «${row.own}» → «${other.own}»`, row.path);
    if (row.box.some((n, i) => Math.abs(n - other.box[i]) > 0.05)) note(`medidas ${row.box} → ${other.box}`, row.path);
    for (const name of new Set([...Object.keys(row.attributes), ...Object.keys(other.attributes)])) {
      if (row.attributes[name] !== other.attributes[name]) note(`atributo ${name}: ${row.attributes[name]} → ${other.attributes[name]}`, row.path);
    }
    for (const part of ["style", "before", "after"]) {
      if (!row[part] !== !other[part]) { note(`${part} solo en uno`, row.path); continue; }
      if (row[part]) for (const name of Object.keys(row[part])) if (row[part][name] !== other[part][name]) note(`${part} ${name}: ${row[part][name].slice(0, 90)} → ${other[part][name]?.slice(0, 90)}`, row.path);
    }
  }
  for (const left of known.keys()) note("sobra en B", left);
  for (const [what, where] of [...seen].slice(0, 60)) console.log(`  ${what}  [${where.length}] ${where[0].slice(-110)}`);
}
console.log(`\n${total} diferencias.`);
await chrome.close();
