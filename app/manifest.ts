import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mindware Labs",
    short_name: "Mindware Labs",
    description:
      "Software engineering studio — product, integrations, cloud, data and AI, end to end.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      {
        src: "/images/icons/mindware-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/icons/mindware-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/images/icons/mindware-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
