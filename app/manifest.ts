import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Back2You",
    short_name: "Back2You",
    description: "Found something? Lost something? Get it back2you.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8FF",
    theme_color: "#004EE0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
