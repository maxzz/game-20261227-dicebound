import { build } from "esbuild";
import { mkdir, cp, rm } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist/public", { recursive: true });
await cp("public", "dist/public", { recursive: true });
await build({
  entryPoints: ["src/server.ts", "src/game.ts"],
  outdir: "dist",
  bundle: false,
  platform: "node",
  format: "esm",
  target: "node22",
  sourcemap: true,
  minify: false,
});
await build({
  entryPoints: ["src/client.ts"],
  outfile: "dist/public/client.js",
  bundle: true,
  platform: "browser",
  format: "esm",
  target: "es2022",
  sourcemap: true,
  minify: false,
});
console.log("Built standalone server, game rules, and browser assets.");
