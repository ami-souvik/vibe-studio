import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AtelierOS",
    short_name: "Atelier",
    description: "Atelier - Interior Design Management Studio",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F9FB",
    theme_color: "#1A1D2B",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/company_logo.png",
        sizes: "1000x1000",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
