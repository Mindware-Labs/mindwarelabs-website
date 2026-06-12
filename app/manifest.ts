import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mindware Labs",
    short_name: "Mindware Labs",
    description:
      "Custom software studio — web applications, internal systems, and integrations built around your business.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      {
        src: "/images/icons/logo_size_invert.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}
