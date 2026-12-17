import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mindware Labs",
    short_name: "Mindware Labs",
    description:
      "Custom software studio — web applications, internal systems, and integrations built around your business.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1e1b22",
    icons: [
      {
        src: "/images/icons/logo_size_invert.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}
