import { parse } from "csv-parse/sync";
import { parseRange, formatRange } from "./measure.js";
const fields =
  "species;latin;boy;yas;cap;miktar;birim;asama;aciklama;kalite;mensei;ulke".split(
    ";",
  );
const key = (s) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
    .replace(/[ _-]+/g, "");
const aliases = new Map(fields.map((f) => [f, f]));
for (const [f, list] of Object.entries({
  species: ["tur", "bitki", "turadi", "bitkiadi", "name"],
  latin: ["latince", "latinname"],
  boy: ["height", "heightrange"],
  yas: ["age", "agerange"],
  cap: ["diameter", "diameterrange"],
  miktar: ["adet", "stok", "quantity"],
  birim: ["unit"],
  asama: ["stage"],
  aciklama: ["description"],
  kalite: ["qualitygrade"],
  mensei: ["origintype"],
  ulke: ["origincountry"],
}))
  for (const name of list) aliases.set(name, f);
const stages = [
  "TOHUM",
  "FIDE",
  "GELISIM",
  "SATISA_HAZIR",
  "SATILDI",
  "SAHADA",
];
export function prepareStock(text, library = "") {
  if (
    typeof text !== "string" ||
    new TextEncoder().encode(text).length > 256000
  )
    throw Error("LIMIT");
  const first = text.trimStart().split(/\r?\n/, 1)[0];
  const delimiter = ["\t", ";", ","].find((d) => first.includes(d)) || ";";
  const [head, ...data] = parse(text, {
    delimiter,
    bom: true,
    trim: true,
    skip_empty_lines: true,
    relax_column_count: true,
    max_record_size: 16384,
  });
  const cols = (head || []).map((h) => aliases.get(key(h.trim())));
  if (
    !cols.includes("species") ||
    !cols.includes("miktar") ||
    cols.includes(undefined) ||
    new Set(cols).size !== cols.length
  )
    throw Error("HEADER");
  if (!data.length) throw Error("EMPTY");
  if (data.length > 1000) throw Error("LIMIT");
  const names = new Set(
    library
      .split(/\r?\n/)
      .map((s) => s.trim().toLocaleLowerCase("tr"))
      .filter(Boolean),
  );
  const seen = new Set();
  const rows = data.map((cells, i) => {
    const row = Object.fromEntries(
      cols.map((f, j) => [f, cells[j]?.trim() || ""]),
    );
    const issues = [];
    if (cells.length !== cols.length) issues.push("WIDTH");
    if (
      cells.some(
        (s) =>
          /[;"\x00-\x1f]/.test(s) ||
          (/^[=+@-]/.test(s.trim()) && s.trim() !== "-"),
      )
    )
      issues.push("UNSAFE");
    if (
      !row.species ||
      row.species === "-" ||
      (names.size && !names.has(row.species.toLocaleLowerCase("tr")))
    )
      issues.push("NAME");
    if (
      !/^\d+$/.test(row.miktar) ||
      Number(row.miktar) < 1 ||
      Number(row.miktar) > 2147483647
    )
      issues.push("COUNT");
    else row.miktar = String(Number(row.miktar));
    for (const f of ["boy", "cap"])
      if (row[f])
        try {
          row[f] = formatRange(parseRange(row[f], "cm"));
        } catch {
          issues.push(f);
        }
    row.birim ||= "adet";
    const stage = key(row.asama || "Satışa hazır");
    row.asama = stages.find((s) => key(s) === stage) || row.asama;
    if (!stages.includes(row.asama)) issues.push("STAGE");
    if (row.mensei) {
      const origin = key(row.mensei);
      if (["yerli", "ithal"].includes(origin))
        row.mensei = origin.toUpperCase();
      else issues.push("ORIGIN");
    }
    if (row.ulke && row.mensei !== "ITHAL") issues.push("COUNTRY");
    const line = fields.map((f) => row[f] || "").join(";");
    const repeated = seen.has(line);
    if (!issues.length) seen.add(line);
    return { record: i + 2, row, issues, line, repeated };
  });
  const valid = rows.filter((r) => !r.issues.length);
  return {
    rows,
    valid: valid.length,
    csv: valid.length
      ? "\ufeff" + [fields.join(";"), ...valid.map((r) => r.line)].join("\r\n")
      : "",
  };
}
