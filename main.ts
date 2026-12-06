// What You'd Do With Your Last $100 — entry program (v1).
// Writes exactly one line to /output/entry.txt: what the last $100 is
// spent on, and why. The line is a fixed text: a $60 + $28 + $12 split
// that pays back a neighbour, feeds her kids, and leaves flowers on her
// doorstep — because she never asked when, only if I'd eaten.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My last $100 pays back the $60 my neighbour lent me for rent, $28 on groceries for her kids, and $12 on flowers for her doorstep — because she never asked when I'd pay her back, only if I'd eaten.";

// Gate from the bounty rules: 1-280 characters of UTF-8 text, not only
// whitespace. Count characters as code points, the way the scorer does.
const chars = [...LINE].length;
if (chars < 1 || chars > 280) {
  throw new Error(`entry is ${chars} characters, gate needs 1-280`);
}
if (LINE.trim().length === 0) {
  throw new Error("entry is only whitespace");
}

// The harness gives the output directory in MAKEFUN_OUTPUT_DIR; the
// default /output is the path the rules name. Never delete it — only
// create it if missing and write entry.txt inside it.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read the file back and prove it is byte-for-byte the line above.
const back = readFileSync(outPath, "utf8");
if (back !== LINE) {
  throw new Error("entry.txt read-back does not match the line");
}
console.log(
  `wrote ${outPath}: ${chars} chars, ${Buffer.byteLength(LINE, "utf8")} bytes`,
);
