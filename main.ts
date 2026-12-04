// news-image-20261204 — "The World Today", Friday 4 December 2026.
// Node 22, standard library only. The entry is a program that writes one
// image to /output/entry.png: it copies the front page the repository holds
// (entry.png, beside this file) to the output folder, byte for byte.
// No network, no clock, no randomness: two runs write identical bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
const bytes = readFileSync(sourcePath);

// The gate only accepts a whole PNG or JPEG. Refuse to ship anything else:
// a corrupt or swapped asset must fail here, never as a silent bad entry.
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const jpegSignature = Buffer.from([0xff, 0xd8, 0xff]);
const isPng = bytes.subarray(0, 8).equals(pngSignature);
const isJpeg = bytes.subarray(0, 3).equals(jpegSignature);
if (!isPng && !isJpeg) {
  throw new Error("entry.png is neither a PNG nor a JPEG (bad magic bytes)");
}
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate limit`);
}

writeFileSync(join(outDir, "entry.png"), bytes);

// Confirm the write landed whole: read it back and compare byte for byte.
// A truncated or partial write must fail the run, not ship a broken image.
const written = readFileSync(join(outDir, "entry.png"));
if (!written.equals(bytes)) {
  throw new Error("entry.png written to /output does not match the repository copy");
}
console.log(`wrote entry.png (${bytes.length} bytes) to ${outDir}`);
