import { existsSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { fileURLToPath } from "node:url";
import { loadKeys } from "./contact/node.ts";
import { site } from "./site.ts";

const root = fileURLToPath(new URL("../dist", import.meta.url));

/* El sitio compilado, en un puerto. Con 0 el sistema elige uno libre. */
export async function listen(port: number, host?: string) {
  const server = createServer(await site(root));
  return new Promise<Server>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve(server));
  });
}

/* Servidor de producción, sin dependencias. `PORT` y `HOST` son opcionales. */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  loadKeys();
  const port = Number(process.env.PORT ?? 3000);
  if (!existsSync(root)) {
    console.error("Falta la compilación. Ejecuta antes: npm run build");
    process.exit(1);
  }
  try {
    await listen(port, process.env.HOST);
    console.log(`Mindware Labs en http://localhost:${port}`);
  } catch (error) {
    console.error((error as NodeJS.ErrnoException).code === "EADDRINUSE" ? `El puerto ${port} está ocupado. Elige otro con PORT.` : error);
    process.exit(1);
  }
}
