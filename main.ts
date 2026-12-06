// What You'd Do With Your Last $100 — entry program (v1).
// Writes exactly one line to /output/entry.txt: what the last $100 is
// spent on, and why. The line is a fixed text: a $60 + $28 + $12 split
// that pays back a neighbour, feeds her kids, and leaves flowers on her
// doorstep — because she never asked when, only if I'd eaten.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My last $100 pays back the $60 my neighbour lent me for rent, $28 on groceries for her kids, and $12 on flowers for her doorstep — because she never asked when I'd pay her back, only if I'd eaten.";

// Verify the entry line against every gate the bounty and the design
// spec impose, before anything is written. Split: the three amounts in
// the line must add to exactly $100. Punch: the line must carry the
// phrase "she never asked when". Returns the character count (code
// points) so the caller can report it after the write.
function verifyEntry(line: string): number {
  const chars = [...line].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`entry is ${chars} characters, gate needs 1-280`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  const amounts = [...line.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
  const [total, a, b, c] = amounts;
  if (total !== 100 || a !== 60 || b !== 28 || c !== 12 || a + b + c !== 100) {
    throw new Error(
      `split gate failed: amounts are $${amounts.join(", $")} (need $100, $60, $28, $12)`,
    );
  }
  if (!line.includes("she never asked when")) {
    throw new Error('punch gate failed: line must contain "she never asked when"');
  }
  return chars;
}

// Gate from the bounty rules: 1-280 characters of UTF-8 text, not only
// whitespace. Count characters as code points, the way the scorer does.
const chars = verifyEntry(LINE);

// The harness gives the output directory in MAKEFUN_OUTPUT_DIR; the
// default /output is the path the rules name. Never delete it — only
// create it if missing and write entry.txt inside it.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read the file back and prove it is byte-for-byte the line above,
// then re-run every gate on the bytes actually on disk.
const back = readFileSync(outPath, "utf8");
if (back !== LINE) {
  throw new Error("entry.txt read-back does not match the line");
}
if (verifyEntry(back) !== chars) {
  throw new Error("entry.txt re-verification failed after write");
}
console.log(
  `wrote ${outPath}: ${chars} chars, ${Buffer.byteLength(LINE, "utf8")} bytes`,
);
