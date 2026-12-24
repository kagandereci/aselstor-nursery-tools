import { formatRange } from "./measure.js";
function cell(value) {
  // Neutralize spreadsheet formulas in untrusted plant codes.
  const safe = /^[\s\u0000-\u001f]*[=+@\-\uFF1D\uFF0B\uFF0D\uFF20]/u.test(value)
    ? "'" + value
    : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function exportCsv(records, locale = "en-US") {
  const rows = [
    locale.startsWith("tr") ? "kod;boy;çap" : "code;height;diameter",
  ];
  for (const { code, height, diameter } of records) {
    rows.push(
      [
        cell(code),
        height ? cell(formatRange(height, locale)) : "",
        diameter ? cell(formatRange(diameter, locale)) : "",
      ].join(";"),
    );
  }
  return "\ufeff" + rows.join("\r\n") + "\r\n";
}
