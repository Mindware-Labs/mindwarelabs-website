import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// Para dibujar un componente del servidor sin levantar Next.js: resuelve `@/` y
// las extensiones, traduce el TSX y deja las clases de cada hoja con su nombre.
const root = new URL("../", import.meta.url);

registerHooks({
  resolve(name, context, next) {
    const from = name.startsWith("@/") ? new URL(name.slice(2), root)
      : name.startsWith(".") && context.parentURL?.endsWith(".tsx") ? new URL(name, context.parentURL) : null;
    if (!from) return next(name, context);
    const file = ["", ".ts", ".tsx", "/index.ts"].map((end) => new URL(from.href + end)).find((url) => /\.\w+$/.test(url.pathname) && existsSync(url));
    return file ? { url: file.href, shortCircuit: true } : next(name, context);
  },
  load(url, context, next) {
    if (url.endsWith(".module.css")) {
      return { format: "module", shortCircuit: true, source: "export default new Proxy({}, { get: (_, name) => name });" };
    }
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext, verbatimModuleSyntax: true },
    });
    return { format: "module", shortCircuit: true, source: outputText };
  },
});
