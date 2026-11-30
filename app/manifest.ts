import type { MetadataRoute } from "next";

// Brand identity › Implementation (design/klar/docs/brand.md). Web-app metadata
// only: no `display` mode, service worker or install prompt. Those are product
// decisions for a later phase.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Leben in Deutschland",
    short_name: "Leben in Deutschland",
    lang: "de",
    start_url: "/",
    theme_color: "#1B2A4A",
    background_color: "#FBF8F2",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
