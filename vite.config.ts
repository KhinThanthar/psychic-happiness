import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff,woff2,webmanifest}"],
      },
      registerType: "prompt",
      manifest: {
        name: "TRUST NO ONE",
        short_name: "Trust No One",
        description: "A Burmese keyword-based imposter party game.",
        theme_color: "#0B1712",
        background_color: "#0B1712",
        display: "standalone",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
