import { defineConfig } from "vite";
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 1300,
    rollupOptions: { output: { manualChunks: { engine: ["phaser"] } } },
  },
});
