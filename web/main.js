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
    platform: t("Aselstor’a git", "Visit Aselstor"),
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

import { prepareStock } from "../src/index.js";
import stockSample from "../examples/stock.csv";
const issues = {
  HEADER: [
    "Başlıklarda Tür ve Adet gerekli. Ek sütunları ve tekrarları kontrol edin.",
    "Use species and quantity. Check extra or duplicate headers.",
  ],
  EMPTY: ["Başlıkların altına kayıt ekleyin.", "Add rows below the headers."],
  LIMIT: ["En fazla 1.000 satır ve 256 KB.", "Up to 1,000 rows and 256 KB."],
  NAME: ["Tür eksik veya listede yok", "Missing or unlisted species"],
  WIDTH: ["Sütun sayısı farklı", "Wrong column count"],
  UNSAFE: ["Formül veya geçersiz karakter", "Formula or unsupported character"],
  COUNT: ["Pozitif tam sayı girin", "Enter a positive integer"],
  boy: ["Boyu ve birimi kontrol edin", "Check height and unit"],
  cap: ["Çapı ve birimi kontrol edin", "Check diameter and unit"],
  STAGE: ["Aşamayı kontrol edin", "Check stage"],
  ORIGIN: ["Yerli veya ithal girin", "Use YERLI or ITHAL"],
  COUNTRY: ["Ülke için ithal seçin", "Country requires ITHAL"],
  FILE: [
    "UTF-8 CSV veya sekmeli metin kullanın.",
    "Use UTF-8 CSV or tab-separated text.",
  ],
};
const explain = (k) => (issues[k] || issues.FILE)[Number(en)];
let result,
  demo = true,
  inputVersion = 0;
function cell(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}
function report() {
  $("save").textContent = t("CSV indir", "Download CSV");
  $("save").disabled = true;
  $("totals").className = "bad";
  $("lots").replaceChildren();
  $("trial").hidden = !demo || $("sheet").value !== stockSample;
  $("demo").textContent = demo ? t("Örnek liste", "Example list") : "";
  try {
    if (!$("sheet").value.trim()) {
      $("totals").textContent = t("Liste bekleniyor", "Waiting for list");
      return;
    }
    result = prepareStock($("sheet").value, $("library").value);
    const { rows, valid } = result;
    $("totals").className = "";
    $("totals").textContent =
      valid +
      t(" parti hazır · ", " ready · ") +
      (rows.length - valid) +
      t(" hatalı", " invalid");
    for (const { record, row, issues, repeated } of rows) {
      const tr = document.createElement("tr");
      if (issues.length || repeated) tr.className = "bad";
      for (const v of [
        record,
        row.species || "—",
        row.boy || "—",
        row.miktar || "—",
        issues.length
          ? issues.map(explain).join(" · ")
          : repeated
            ? t("Tekrar · dahil", "Repeat · included")
            : t("✓ Hazır", "✓ Ready"),
      ])
        tr.append(cell("td", v));
      $("lots").append(tr);
    }
    $("save").disabled = !valid;
    $("save").textContent =
      t("Hazır partileri indir", "Download ready lots") +
      " (" +
      valid +
      ") · CSV";
  } catch (e) {
    $("totals").textContent = explain(e.message);
  }
}
function stockCopy() {
  const labels = {
    template: t("Şablon indir", "Get template"),
    trial: t(
      "Dene · Biberiye miktarını 30 yap",
      "Try it · Set Biberiye quantity to 30",
    ),
    feedback: t("Deneyimini paylaş (GitHub)", "Share feedback on GitHub"),
    safe: t(
      "Kopyalanan bağlantı yalnızca aracı açar. GitHub yorumları herkese açıktır. Firma ve müşteri bilgisi veya gerçek stok dosyası paylaşmayın.",
      "The link opens the tool without your data. GitHub feedback is public. Leave out company, customer and inventory data.",
    ),
    stockTab: t("Stok aktarımı", "Stock import"),
    qrTab: t("QR etiketleri", "QR labels"),
    stockTitle: t(
      "Fidan stok listenizi kontrol edin",
      "Check your nursery stock list",
    ),
    lead: t(
      "Excel’den yapıştırın, hataları düzeltin ve Aselstor için CSV indirin. Ücretsiz ve üyeliksiz.",
      "Paste from Excel, fix errors and download a CSV for Aselstor. Free, no signup.",
    ),
    listTitle: t("Fidan listesi", "Plant list"),
    choose: t("CSV aç", "Open CSV"),
    guide: t(
      "İlk satıra Tür ve Adet başlıklarını yazın. Boy ve Çap için ölçü birimi ekleyin.",
      "Start with species and quantity headers. Include units for height and diameter.",
    ),
    example: t("Örneği yükle", "Load example"),
    clear: t("Temizle", "Clear"),
    match: t(
      "Firma tür listesiyle karşılaştır",
      "Compare with company species",
    ),
    output: t("Aktarım önizlemesi", "Import preview"),
    defaults: t(
      "Boş birim “adet”, boş aşama “Satışa hazır” olur. Hatalı satırlar dosyaya eklenmez.",
      "Blank unit defaults to adet and blank stage to SATISA_HAZIR. Invalid rows are excluded.",
    ),
    privacy: t(
      "Liste cihazınızda işlenir. Hesabınıza otomatik kayıt yapılmaz. İçe aktarmadan önce tür adlarını firmanızdaki adlarla eşleştirin.",
      "Processed locally. No automatic account changes. Match species names to your company before importing.",
    ),
    save: t("CSV indir", "Download CSV"),
  };
  for (const [id, v] of Object.entries(labels)) $(id).textContent = v;
  tab(!$("qr").hidden);
  $("library").placeholder = t(
    "Her satıra bir tür adı yazın.",
    "Enter one species per line.",
  );
  $("thead").replaceChildren(
    ...(en
      ? ["#", "Species", "Height", "Qty", "Check"]
      : ["#", "Tür", "Boy", "Miktar", "Kontrol"]
    ).map((h) => cell("th", h)),
  );
  report();
}
function tab(qr) {
  $("copyLink").textContent = qr
    ? t("QR aracı bağlantısını kopyala", "Copy QR tool link")
    : t("Stok aracı bağlantısını kopyala", "Copy stock tool link");
  $("copied").hidden = true;
  $("qr").hidden = !qr;
  $("stock").hidden = qr;
  $("stockTab").setAttribute("aria-pressed", String(!qr));
  $("qrTab").setAttribute("aria-pressed", String(qr));
}
$("stockTab").onclick = () => selectTab(false);
$("qrTab").onclick = () => selectTab(true);
$("language").addEventListener("click", stockCopy);
$("sheet").oninput = () => {
  inputVersion++;
  demo = false;
  report();
};
$("library").oninput = report;
$("clear").onclick = () => {
  inputVersion++;
  demo = false;
  $("sheet").value = "";
  report();
  $("sheet").focus();
};
$("example").onclick = () => {
  inputVersion++;
  demo = true;
  $("sheet").value = stockSample;
  report();
};
$("choose").onclick = () => $("upload").click();
$("upload").onchange = async () => {
  const file = $("upload").files[0];
  if (!file) return;
  $("upload").value = "";
  $("clear").click();
  const version = inputVersion;
  try {
    if (file.size > 256000) throw Error("LIMIT");
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
    if (version !== inputVersion) return;
    $("sheet").value = text;
    report();
  } catch (e) {
    if (version === inputVersion) $("totals").textContent = explain(e.message);
  }
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([result.csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "aselstor-stok.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
$("sheet").value = stockSample;
stockCopy();

const publicUrl = "https://aselstor-nursery-tools.brightjam14.chatgpt.site/";
$("copyLink").onclick = async () => {
  const link =
    publicUrl + (en ? "?lang=en" : "") + ($("qr").hidden ? "#stock" : "#qr");
  const status = $("copied");
  try {
    await navigator.clipboard.writeText(link);
    status.textContent = t("Bağlantı kopyalandı.", "Link copied.");
  } catch {
    status.textContent = link;
  }
  status.hidden = false;
};
$("trial").onclick = () => {
  if (!demo) return;
  $("sheet").value = stockSample.replace(";?;", ";30;");
  inputVersion++; report();
  $("sheet").focus();
};
$("template").onclick = () => {
  const a = document.createElement("a");
  const header = en
    ? "species;quantity;height;diameter;stage"
    : "Tür;Adet;Boy;Çap;Aşama";
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + header + "\r\n"], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "aselstor-template.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
if (new URLSearchParams(location.search).get("lang") === "en")
  $("language").click();
function route() {
  tab(location.hash === "#qr");
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();

function selectTab(qr) {
  tab(qr);
  if (location.protocol.startsWith("http"))
    history.replaceState(null, "", qr ? "#qr" : "#stock");
}
