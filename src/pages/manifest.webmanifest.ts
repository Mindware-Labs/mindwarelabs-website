import type { APIRoute } from "astro";
import { SITE_NAME } from "@/lib/site";

const icon = (name: string, size: number, purpose?: string) => ({
  src: `/images/icons/mindware-${name}.png`, sizes: `${size}x${size}`, type: "image/png", purpose,
});

export const GET: APIRoute = () => new Response(JSON.stringify({
  name: SITE_NAME,
  short_name: SITE_NAME,
  description: "Software engineering studio — product, integrations, cloud, data and AI, end to end.",
  start_url: "/",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#ffffff",
  icons: [icon("192", 192), icon("512", 512), icon("maskable", 512, "maskable")],
}), { headers: { "Content-Type": "application/manifest+json" } });
