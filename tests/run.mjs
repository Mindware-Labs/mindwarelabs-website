/* npm test [-- archivo…]
   Prueba la compilación de `dist`. Con HERO_URL se prueba un servidor que ya esté
   en marcha. Sin él, levanta uno en un puerto libre y lo cierra al terminar. Cada
   archivo corre en su propio proceso, varios a la vez. */

import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { listen } from "../server/serve.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
let server;
let url = process.env.HERO_URL;
if (!url) {
  if (!existsSync(`${root}dist/404.html`)) {
    console.error("Falta la compilación. Ejecuta antes «npm run build».");
    process.exit(1);
  }
  server = await listen(0);
  url = `http://127.0.0.1:${server.address().port}`;
}

const asked = process.argv.slice(2);
const files = readdirSync(`${root}tests`).filter((name) => name.endsWith(".test.mjs"))
  .filter((name) => !asked.length || asked.some((part) => name.includes(part))).map((name) => `tests/${name}`);
const child = spawn(process.execPath, ["--test", "--test-reporter=spec", ...files], { cwd: root, stdio: "inherit", env: { ...process.env, HERO_URL: url } });
child.on("exit", (code) => {
  server?.close();
  server?.closeAllConnections();
  process.exitCode = code ?? 1;
});
