import type { MetadataRoute } from "next";
import { FEST_NAME, FEST_TAGLINE } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${FEST_NAME} — Cultural Fest Portal`,
    short_name: "Amritotsavam",
    description: FEST_TAGLINE,
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8fa",
    theme_color: "#b91c1c",
    icons: [
      {
        src: "/home-logo.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
