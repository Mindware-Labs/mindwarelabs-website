import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

// Los módulos del proyecto se importan entre sí sin extensión, como pide
// TypeScript. Node la necesita: aquí se completa, junto con el prefijo `@/`.
// Requiere Node.js 22.15.
const root = new URL("../", import.meta.url);
// Fuera de una petición no hay cabeceras: una prueba puede dejarlas en `globalThis.incoming`.
const HEADERS = "data:text/javascript,export const headers = async () => new Headers(globalThis.incoming);";
registerHooks({
  resolve(name, context, next) {
    if (name === "next/headers") return { url: HEADERS, shortCircuit: true };
    const own = name.startsWith("@/");
    if ((own || name.startsWith(".")) && context.parentURL?.endsWith(".ts")) {
      const path = own ? name.slice(2) : name;
      for (const end of [".ts", "/index.ts"]) {
        const file = new URL(path + end, own ? root : context.parentURL);
        if (existsSync(file)) return { url: file.href, shortCircuit: true };
      }
    }
    return next(name, context);
  },
});
