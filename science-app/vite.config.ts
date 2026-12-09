import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  base: "/science/",
  plugins: [react(), tailwindcss()],
  build: { outDir: "../science", emptyOutDir: true },
  server: { port: 5178 },
  preview: { port: 4178 },
});
