import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const asset = name => new URL("../public/" + name, import.meta.url);

// Package the existing transparent brand mark without a tile or a second logo layer.
const symbol = await readFile(asset("logo_symbol.png"));
const sizes = [16, 32, 48, 64, 96, 180, 192, 512];
const images = new Map();
for (const size of sizes) {
  const name = ({64: "favicon", 180: "apple-touch-icon", 192: "pwa-192", 512: "pwa-512"})[size]
    ?? `favicon-${size}x${size}`;
  const png = await sharp(symbol)
    .resize(size, size, { fit: "contain", background: "transparent" })
    .png().toBuffer();
  images.set(size, png);
  await writeFile(asset(name + ".png"), png);
}

// ICO directory entries point to the same PNGs used by modern browsers.
const frames = [16, 32, 48, 64, 96];
const header = Buffer.alloc(6 + frames.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((size, i) => {
  const entry = 6 + i * 16;
  header[entry] = header[entry + 1] = size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images.get(size).length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images.get(size).length;
});
await writeFile(asset("favicon.ico"), Buffer.concat([header, ...frames.map(size => images.get(size))]));
await writeFile(asset("favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 170">
  <image width="170" height="170" href="data:image/png;base64,${symbol.toString("base64")}"/>
</svg>\n`);
