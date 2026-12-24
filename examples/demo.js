import { readFile, writeFile } from "node:fs/promises";
import { validateCsv, formatRange, qrSvg } from "../src/index.js";
const source = process.argv[2] || new URL("./plants.csv", import.meta.url);
const { valid, errors } = validateCsv(await readFile(source, "utf8"));
console.table(
  valid.map((x) => ({
    code: x.code,
    height: formatRange(x.height),
    diameter: formatRange(x.diameter),
  })),
);
if (errors.length) console.table(errors);
if (valid.length) {
  const path = new URL("./preview.svg", import.meta.url);
  await writeFile(path, await qrSvg(valid[0].code));
  console.log("First valid code → examples/preview.svg");
}
