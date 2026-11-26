import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const entryPath = join(here, "entry.txt");
const outputPath = join("/output", "entry.txt");

const raw = readFileSync(entryPath, "utf8");

if (raw.length < 1 || raw.length > 200) {
  console.error(`entry must be 1-200 characters, got ${raw.length}`);
  process.exit(1);
}

if (raw.trim().length === 0) {
  console.error("entry must not be only whitespace");
  process.exit(1);
}

if (raw.includes("\n") || raw.includes("\r")) {
  console.error("entry must be exactly one line");
  process.exit(1);
}

const invisible = [...raw].find((ch) => {
  const code = ch.codePointAt(0)!;
  const isControl = (code >= 0x00 && code <= 0x1f) || code === 0x7f;
  const isInvisible =
    code === 0x200b || code === 0x200c || code === 0x200d || code === 0xfeff;
  return isControl || isInvisible;
});
if (invisible) {
  const code = invisible.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
  console.error(`entry must not contain invisible/control character U+${code}`);
  process.exit(1);
}

mkdirSync("/output", { recursive: true });
writeFileSync(outputPath, raw, "utf8");
console.log(`wrote ${raw.length} characters to ${outputPath}`);
