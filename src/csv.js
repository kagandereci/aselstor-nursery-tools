import { parse } from "csv-parse/sync";
import { parseRange } from "./measure.js";

const columns = new Map([
  ["code", "code"],
  ["kod", "code"],
  ["height", "height"],
  ["boy", "height"],
  ["diameter", "diameter"],
  ["çap", "diameter"],
  ["cap", "diameter"],
]);
export function validateCsv(text, delimiter = ";") {
  if (typeof text !== "string" || text.length > 2_000_000)
    throw new RangeError("INVALID_INPUT");
  if (![";", ",", "\t"].includes(delimiter))
    throw new RangeError("INVALID_DELIMITER");
  const [head, ...rows] = parse(text, {
    delimiter,
    bom: true,
    trim: true,
    skip_empty_lines: true,
    relax_column_count: true,
    max_record_size: 16384,
  });
  const fields = (head || []).map((h) => columns.get(h.trim().toLowerCase()));
  if (
    !fields.includes("code") ||
    fields.length < 2 ||
    fields.includes(undefined) ||
    new Set(fields).size !== fields.length
  )
    throw new Error("INVALID_HEADERS");
  if (!rows.length) throw new Error("NO_RECORDS");
  const valid = [],
    errors = [],
    seen = new Set();
  rows.forEach((row, i) => {
    const record = i + 2;
    const issue = (field, reason) => errors.push({ record, field, reason });
    if (row.length !== fields.length) return issue("*", "COLUMN_COUNT");
    const before = errors.length;
    const data = Object.fromEntries(fields.map((f, j) => [f, row[j].trim()]));
    if (
      !data.code ||
      data.code.length > 120 ||
      /[\u0000-\u001f]/.test(data.code)
    )
      issue("code", "INVALID_CODE");
    else if (seen.has(data.code)) issue("code", "DUPLICATE_CODE");
    else seen.add(data.code);
    const item = { code: data.code };
    for (const field of ["height", "diameter"]) {
      if (!(field in data)) continue;
      try {
        item[field] = parseRange(data[field]);
      } catch (e) {
        issue(field, e.message);
      }
    }
    if (before === errors.length && !item.height && !item.diameter)
      issue("*", "MISSING_MEASUREMENT");
    if (before === errors.length) valid.push(item);
  });
  return { valid, errors };
}
