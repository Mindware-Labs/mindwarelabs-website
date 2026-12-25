import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

// Los módulos del proyecto se importan entre sí sin extensión, como pide
// TypeScript. Node la necesita: aquí se completa. Requiere Node.js 22.15.
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith(".") && context.parentURL?.endsWith(".ts")) {
      for (const path of [`${name}.ts`, `${name}/index.ts`]) {
        const file = new URL(path, context.parentURL);
        if (existsSync(file)) return { url: file.href, shortCircuit: true };
      }
    }
    return next(name, context);
  },
});
