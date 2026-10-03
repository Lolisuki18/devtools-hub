import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DevForge - Bộ công cụ lập trình",
    short_name: "DevForge",
    description:
      "Xưởng công cụ tiện ích lập trình chạy 100% trên trình duyệt - dùng được cả khi không có mạng.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#090d16",
    theme_color: "#059669",
    lang: "vi",
    categories: ["developer", "utilities", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
