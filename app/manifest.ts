import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "bangkhuang.cuts Admin",
    short_name: "BK Admin",
    start_url: "/admin/schedule",
    display: "standalone",
    background_color: "#FDF1E3",
    theme_color: "#FDF1E3",
    icons: [{ src: "/pwa-icon", sizes: "512x512", type: "image/png" }],
  };
}
