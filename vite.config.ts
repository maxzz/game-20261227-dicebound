import { defineConfig } from "vite";

const gameServer = "http://127.0.0.1:3000";

export default defineConfig({
  publicDir: "public",
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: {
      "/ws": {
        target: gameServer,
        ws: true,
      },
    },
  },
  build: {
    outDir: "dist/public",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
  },
});
