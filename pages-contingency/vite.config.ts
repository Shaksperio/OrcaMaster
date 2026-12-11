import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "/OrcaMaster/",
  plugins: [react()],
  build: {
    outDir: fileURLToPath(new URL("../dist-pages", import.meta.url)),
    emptyOutDir: true,
    sourcemap: false,
  },
});
