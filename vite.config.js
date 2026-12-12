import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// SITE_URL (set it in Netlify) > Netlify's URL > placeholder.
const SITE_URL = process.env.SITE_URL || process.env.URL || "https://sujal-lohan.netlify.app";

export default defineConfig({
  plugins: [react()],
  define: {__SITE_URL__: JSON.stringify(SITE_URL)},
  build: {
    target: "es2020",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 700
  }
});
