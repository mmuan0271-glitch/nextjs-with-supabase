import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ConnectPHL",
    short_name: "ConnectPHL",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#022F40",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/app-icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
