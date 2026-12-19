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
        src: "/images/icons/logo_size_invert.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}
