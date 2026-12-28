import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { getViteConfig } from "astro/config";
import { createServer } from "vite";

// Dibuja un componente de Astro suelto, sin compilar el sitio.
const config = await getViteConfig({ logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } }, { logLevel: "error" })({ mode: "test", command: "serve" });
const server = await createServer(config);
const container = await AstroContainer.create();

export async function draw(path, props) {
  const { default: component } = await server.ssrLoadModule(path);
  return container.renderToString(component, { props });
}

export const close = () => server.close();
