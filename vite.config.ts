import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (folder: string) => fileURLToPath(new URL(folder, import.meta.url));
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^kitaloo\/bare\//, replacement: at("./src/bare/") },
      { find: /^kitaloo\//, replacement: at("./src/entry/") },
    ],
  },
  build: { outDir: "dist/site", emptyOutDir: true, target: "es2022" },
});
