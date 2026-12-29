import { readFile, access, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "..");
const prompts = await readdir(resolve(root, "src/prompts"));
assert.equal(prompts.filter((p) => p.endsWith(".json")).length, 8);
for (const file of prompts) {
  const data = JSON.parse(
    await readFile(resolve(root, "src/prompts", file), "utf8"),
  );
  if (data.included_game_asset) {
    await access(resolve(root, data.included_game_asset));
    assert.ok(data.request.prompt.length > 500);
  }
}
for (const file of [
  "pnpm-lock.yaml",
  "src/game.ts",
  "src/client.ts",
  "src/server.ts",
  "docs/original-game-brief.md",
  "docs/conversation-transcript.md",
  "public/assets/icon.png",
  "public/fonts/fonts.css",
  "index.html",
  "vite.config.ts",
])
  await access(resolve(root, file));
const css = await readFile(resolve(root, "public/style.css"), "utf8");
const html = await readFile(resolve(root, "index.html"), "utf8");
assert.ok(!css.includes("fonts.googleapis.com"));
assert.ok(!html.includes("cloudfront.net"));
console.log(
  "Package check passed: eight prompt JSON files, complete local build inputs, bundled runtime branding and fonts.",
);
