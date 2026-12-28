import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

// Los módulos del proyecto se importan entre sí sin extensión o con `@/`, como
// pide TypeScript, y algunos piden la dirección de un archivo con `?url`. Vite lo
// resuelve: aquí se completa para Node. Requiere Node.js 22.15.
const source = new URL("../src/", import.meta.url);

registerHooks({
  resolve(name, context, next) {
    const inside = context.parentURL?.endsWith(".ts") && name.startsWith(".");
    const file = name.startsWith("@/") ? new URL(name.slice(2), source) : inside ? new URL(name, context.parentURL) : null;
    if (!file) return next(name, context);
    if (/\?(url|worker)/.test(name)) return { url: `data:text/javascript,export default ${JSON.stringify(name)}`, shortCircuit: true };
    for (const end of ["", ".ts", "/index.ts"]) {
      const full = new URL(file.href + end);
      if (/\.\w+$/.test(full.pathname) && existsSync(full)) return { url: full.href, shortCircuit: true };
    }
    return next(name, context);
  },
});
