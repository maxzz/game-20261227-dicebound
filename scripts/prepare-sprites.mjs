/** Optional: recreate transparent game sprites from bundled image originals.
 * Not required for pnpm builds: processed PNGs already ship in public/assets.
 */
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const names = ["background", "hero0", "hero1", "hero2", "hero3", "boss"];

function keyGreen(data) {
  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    if (green > 110 && green > red * 1.35 && green > blue * 1.35) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;
    }
  }
}

function alphaBBox(data, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] === 0) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error("Sprite has no opaque pixels after chroma key.");
  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

function thumbnailSize(width, height, max) {
  if (max >= width && max >= height) return { width, height };
  const aspect = width / height;
  const roundAspect = (number, key) => {
    const floor = Math.floor(number);
    const ceil = Math.ceil(number);
    return key(floor) <= key(ceil) ? floor : ceil;
  };
  if (max / max >= aspect) {
    return {
      width: roundAspect(max * aspect, (n) => Math.abs(aspect - n / max)),
      height: max,
    };
  }
  return {
    width: max,
    height: roundAspect(max / aspect, (n) =>
      n === 0 ? 0 : Math.abs(aspect - max / n),
    ),
  };
}

await mkdir(resolve(root, "public/assets"), { recursive: true });

for (const name of names) {
  const input = resolve(root, "src/assets", `${name}.png`);
  const output = resolve(root, "public/assets", `${name}.png`);
  if (name === "background") {
    await sharp(input)
      .ensureAlpha()
      .resize(1280, 720, { kernel: "nearest", fit: "fill" })
      .png()
      .toFile(output);
    continue;
  }

  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  keyGreen(data);
  const box = alphaBBox(data, info.width, info.height);
  const max = name === "boss" ? 256 : 128;
  const size = thumbnailSize(box.width, box.height, max);
  await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract(box)
    .resize(size.width, size.height, { kernel: "nearest", fit: "fill" })
    .png()
    .toFile(output);
}

console.log("Prepared background and sprites in public/assets.");
