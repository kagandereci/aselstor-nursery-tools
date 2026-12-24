import { exportCsv } from "../src/export.js";
import { validateCsv, formatRange, qrSvg } from "../src/index.js";
import sample from "../examples/plants.csv";
const $ = (id) => document.getElementById(id);
let en = false,
  revision = 0,
  ready = [];
const t = (tr, english) => (en ? english : tr);
const messages = {
  INVALID_HEADERS: [
    "Başlıkları ve ayırıcıyı kontrol et.",
    "Check headers and delimiter.",
  ],
  INVALID_UNIT: ["Ölçü birimini kontrol et.", "Check the unit."],
  INVALID_LENGTH: ["Geçersiz uzunluk.", "Invalid length."],
  INVALID_FORMAT: [
    "Ölçü biçimini kontrol et.",
    "Check the measurement format.",
  ],
  REVERSED_RANGE: [
    "Alt sınır üst sınırı aşıyor.",
    "Lower bound exceeds upper bound.",
  ],
  MISSING_UNIT: ["Ölçü birimi eksik.", "Add a unit."],
  MISSING_MEASUREMENT: ["Boy veya çap gerekli.", "Enter height or diameter."],
  INVALID_CODE: ["Kodu kontrol et.", "Check the code."],
  DUPLICATE_CODE: ["Kod tekrarlanıyor.", "Duplicate code."],
  COLUMN_COUNT: ["Sütun sayısı hatalı.", "Wrong column count."],
  NO_RECORDS: ["Veri satırı eksik.", "Add a data record."],
  LIMIT: ["En fazla 200 kayıt ve 256 KB.", "Limit of 200 records and 256 KB."],
  FILE: ["UTF-8 dosyasını kontrol et.", "Check your UTF-8 file."],
};
const reason = (key) =>
  messages[key]?.[Number(en)] ||
  t("CSV biçimini ve tırnakları kontrol et.", "Check CSV format and quoting.");
const measure = (value) => formatRange(value, en ? "en-US" : "tr-TR");
function localize() {
  document.documentElement.lang = en ? "en" : "tr";
  const copy = {
    platform: t("Aselstor’a git ↗", "Visit Aselstor ↗"),
    language: t("English", "Türkçe"),
    title: t("Fidan listesinden QR etikete", "From plant list to QR labels"),
    intro: t(
      "Ölçüleri kontrol et, geçerli kayıtları yazdır. Veriler bu cihazda kalır.",
      "Check sizes and print valid records. Your data stays on this device.",
    ),
    inputTitle: t("Fidan listesi", "Plant list"),
    open: t("Dosya aç", "Open file"),
    sample: t("Örneği yükle", "Load sample"),
    separator: t("Ayırıcı", "Delimiter"),
    check: t("Kontrol et", "Validate"),
    results: t("Kontrol sonucu", "Validation results"),
    help: t(
      "Başlıklar için kod, boy ve çap kullan. Her kayıtta benzersiz kod ve birimli en az bir ölçü gerekli. En fazla 200 kayıt.",
      "Use code, height and diameter as headers. Include a unique code and at least one size with units per record. Up to 200 records.",
    ),
    download: t(
      "Geçerli kayıtları indir (.csv)",
      "Download valid records (.csv)",
    ),
    preview: t("Etiket önizlemesi", "Label preview"),
    print: t("Etiketleri yazdır", "Print labels"),
    note: t(
      "QR yalnızca fidan kodunu içerir. A4 baskıda üst ve alt bilgileri kapat.",
      "QR contains only the plant code. Disable headers and footers for A4 printing.",
    ),
  };
  for (const [key, value] of Object.entries(copy)) $(key).textContent = value;
}
function reset() {
  revision++;
  ready = [];
  $("labels").replaceChildren();
  $("issues").replaceChildren();
  $("print").disabled = $("download").disabled = true;
  $("status").className = "";
  $("status").textContent = t("Listeyi kontrol et.", "Validate the list.");
}
function error(key) {
  reset();
  $("status").className = "error";
  $("status").textContent = reason(key);
}
async function check() {
  reset();
  const current = revision;
  const text = $("source").value;
  if (new Blob([text]).size > 256000) return error("LIMIT");
  let result;
  try {
    result = validateCsv(
      text,
      $("delimiter").value === "tab" ? "\t" : $("delimiter").value,
    );
  } catch (e) {
    return error(e.message);
  }
  const { valid, errors } = result;
  const count = new Set(errors.map((e) => e.record)).size;
  if (count + valid.length > 200) return error("LIMIT");
  const fields = {
    code: t("Kod", "Code"),
    height: t("Boy", "Height"),
    diameter: t("Çap", "Diameter"),
    "*": t("Kayıt", "Record"),
  };
  for (const e of errors) {
    const li = document.createElement("li");
    li.textContent =
      "#" + e.record + " · " + fields[e.field] + " — " + reason(e.reason);
    $("issues").append(li);
  }
  $("status").textContent =
    valid.length +
    t(" geçerli · ", " valid · ") +
    count +
    t(" hatalı kayıt", " invalid records");
  if (count) $("status").className = "error";
  const batch = document.createDocumentFragment();
  for (const [index, row] of valid.entries()) {
    if (index % 10 === 0)
      await new Promise((resolve) => requestAnimationFrame(resolve));
    if (current !== revision) return;
    const card = document.createElement("article"),
      info = document.createElement("div");
    const qr = new DOMParser().parseFromString(
      await qrSvg(row.code),
      "image/svg+xml",
    ).documentElement;
    const code = document.createElement("b");
    code.textContent = row.code;
    info.append(code);
    for (const field of ["height", "diameter"])
      if (row[field]) {
        const line = document.createElement("span");
        line.textContent = fields[field] + " · " + measure(row[field]);
        info.append(line);
      }
    card.append(qr, info);
    batch.append(card);
  }
  if (current !== revision) return;
  $("labels").append(batch);
  ready = valid;
  $("print").disabled = $("download").disabled = !ready.length;
}
$("check").onclick = check;
$("source").oninput = reset;
$("delimiter").onchange = reset;
$("language").onclick = () => {
  en = !en;
  localize();
  check();
};
$("sample").onclick = () => {
  $("source").value = sample;
  $("delimiter").value = ";";
  check();
};
$("open").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  reset();
  $("source").value = "";
  const current = revision;
  if (file.size > 256000) return error("LIMIT");
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
    if (current !== revision) return;
    $("source").value = text;
    $("delimiter").value = text
      .split(/\r?\n/)
      .find((s) => s.trim())
      ?.includes("\t")
      ? "tab"
      : text
            .split(/\r?\n/)
            .find((s) => s.trim())
            ?.includes(";")
        ? ";"
        : ",";
    check();
  } catch {
    if (current === revision) error("FILE");
  }
};
$("print").onclick = () => window.print();
$("download").onclick = () => {
  const link = document.createElement("a");
  const text = exportCsv(ready, en ? "en-US" : "tr-TR");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "nursery.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};
localize();
$("sample").click();
