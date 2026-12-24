import { test } from "node:test";
import assert from "node:assert/strict";
import { Resvg } from "@resvg/resvg-js";
import jsQR from "jsqr";
import {
  parseRange,
  formatRange,
  convertLength,
  validateCsv,
  qrSvg,
} from "../src/index.js";
for (const [input, expected] of [
  ["10-20 cm", "10–20 cm"],
  ["1-1.5 m", "100–150 cm"],
  ["1,5-2 m", "150–200 cm"],
  ["8-12 mm", "0,8–1,2 cm"],
  ["50 cm", "50 cm"],
  ["1 metre", "100 cm"],
  ["10 santimetre", "10 cm"],
  ["80 cm - 1 m", "80–100 cm"],
  ["-", "-"],
  ["Belirtilmedi", "-"],
  ["20–30 cm", "20–30 cm"],
  ["12 inches", "30,48 cm"],
  ["1 ft — 2 feet", "30,48–60,96 cm"],
  ["0 cm", "0 cm"],
])
  test(input, () => assert.equal(formatRange(parseRange(input)), expected));
for (const invalid of [
  "1-2 yıl",
  "50-10 cm",
  "20-30",
  "-2 cm",
  "1..2 cm",
  "1-2-3 cm",
  "3 kg",
])
  test("reject " + invalid, () =>
    assert.throws(() => parseRange(invalid), RangeError),
  );
test("round trips", () => {
  for (const a of ["mm", "cm", "m", "in", "ft"])
    for (const b of ["mm", "cm", "m", "in", "ft"])
      assert.ok(
        Math.abs(convertLength(convertLength(7.25, a, b), b, a) - 7.25) < 1e-10,
      );
});
test("CSV with BOM and quoted delimiter", () => {
  const { valid, errors } = validateCsv(
    '\uFEFFkod;boy;çap\n"A;B";1,5 m;12 mm\nB;3-1 cm;\nC;;\nC;1 m;\nD;1 cm',
  );
  assert.equal(valid[0].code, "A;B");
  assert.equal(valid[0].height.min, 150);
  assert.deepEqual(
    errors.map((e) => e.reason),
    ["REVERSED_RANGE", "MISSING_MEASUREMENT", "DUPLICATE_CODE", "COLUMN_COUNT"],
  );
});
test("English CSV", () =>
  assert.equal(
    validateCsv('code,height\nA,"0,5 m"', ",").valid[0].height.min,
    50,
  ));
test("invalid files", () => {
  for (const file of [
    "code;boy;height\nA;1;2",
    "kod;boy",
    'kod;boy\n"unclosed',
    "code;unknown\nA;2",
  ])
    assert.throws(() => validateCsv(file));
});
test("reject empty and oversized labels", async () => {
  for (const s of ["", "  ", "ç".repeat(257)]) await assert.rejects(qrSvg(s));
});
test("decode rendered QR locally", async () => {
  const code = "Çınar-Örnek-17";
  const svg = await qrSvg(code);
  const { pixels, width, height } = new Resvg(svg, {
    fitTo: { mode: "zoom", value: 8 },
  }).render();
  assert.equal(jsQR(new Uint8ClampedArray(pixels), width, height)?.data, code);
});

import { exportCsv } from "../src/index.js";
for (const locale of ["en-US", "tr-TR"]) {
  test("preserve CSV codes, missing values and mixed units " + locale, () => {
    const input = 'kod;boy;çap\n"A;""1";80 cm – 1 m;8-12 mm\nB;;5 cm';
    const { valid } = validateCsv(input);
    const out = exportCsv(valid, locale);
    assert.equal(out.charCodeAt(0), 0xfeff);
    assert.deepEqual(validateCsv(out), { valid, errors: [] });
  });
}
for (const sign of ["=", "+", "-", "@", "＝"]) {
  test("protect spreadsheets from " + sign, () => {
    const out = exportCsv([{ code: sign + "123", height: parseRange("1 m") }]);
    assert.equal(validateCsv(out).valid[0].code, "'" + sign + "123");
  });
}
test("no invalid records exported", () => {
  const { valid } = validateCsv("code;height\nA;12 mm\nB;1-0 cm\nC;invalid");
  assert.deepEqual(
    validateCsv(exportCsv(valid)).valid.map((r) => r.code),
    ["A"],
  );
});
