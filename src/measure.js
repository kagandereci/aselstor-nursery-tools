const units = new Map();
for (const [key, names] of Object.entries({
  mm: "mm milimetre millimeter millimeters millimetre millimetres",
  cm: "cm santimetre centimeter centimeters centimetre centimetres",
  m: "m metre metres meter meters",
  in: "in inch inches inç",
  ft: "ft foot feet",
}))
  for (const name of names.split(" ")) units.set(name, key);
const mm = { mm: 1, cm: 10, m: 1000, in: 25.4, ft: 304.8 };
function unit(s) {
  const key = units.get(String(s).trim().toLowerCase());
  if (!key) throw new RangeError("INVALID_UNIT");
  return key;
}
export function convertLength(value, from, to) {
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError("INVALID_LENGTH");
  const result = value * (mm[unit(from)] / mm[unit(to)]);
  if (!Number.isFinite(result)) throw new RangeError("OVERFLOW");
  return Number(result.toPrecision(15));
}
function endpoint(text) {
  const match = /^(\d+(?:[.,]\d+)?)\s*([a-zA-ZçÇ]*)$/u.exec(text.trim());
  if (!match) throw new RangeError("INVALID_FORMAT");
  return [Number(match[1].replace(",", ".")), match[2]];
}
export function parseRange(input, target = "cm") {
  if (typeof input !== "string") throw new TypeError("EXPECTED_STRING");
  const text = input.trim();
  if (!text || text === "-" || /^(belirtilmedi|unspecified)$/i.test(text))
    return null;
  const parts = text.split(/[-–—]/);
  if (parts.length > 2) throw new RangeError("INVALID_FORMAT");
  const [lo, a] = endpoint(parts[0]);
  const [hi, b] = parts.length === 2 ? endpoint(parts[1]) : [lo, a];
  if (!a && !b) throw new RangeError("MISSING_UNIT");
  const out = unit(target);
  const min = convertLength(lo, a || b, out),
    max = convertLength(hi, b || a, out);
  if (min > max) throw new RangeError("REVERSED_RANGE");
  return { min, max, unit: out };
}
export function formatRange(range, locale = "tr-TR") {
  if (!range) return "-";
  const fmt = new Intl.NumberFormat(locale, {
    maximumSignificantDigits: 15,
    useGrouping: false,
  });
  const { min, max, unit } = range;
  return (
    fmt.format(min) + (max === min ? "" : "–" + fmt.format(max)) + " " + unit
  );
}
