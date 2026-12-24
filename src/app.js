import QR from "qrcode";
import {
  add,
  validate,
  money,
  left,
  today,
  csv,
  fresh,
  check,
} from "./model.js";
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const sum = (a) => a.reduce((s, n) => s + n, 0);
const tl = (n) =>
  (n / 100).toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
const key = "aselstor.community.v1",
  tabs = [
    "Fidanlık",
    "Stok",
    "Sera ve parseller",
    "Türler",
    "Satış ve hareketler",
    "Yedekler",
  ];
const kinds = { sale: "Satış", in: "Stok girişi", loss: "Fire" };
let data,
  demo = true,
  page = 0,
  snap = null,
  area = "",
  query = "",
  action,
  blocked = false;
const dlg = document.querySelector("dialog");
function notice(s) {
  $("notice").textContent = s;
}
function load() {
  if (new URLSearchParams(location.search).get("demo") === "1") {
    data = fresh(true);
    return;
  }
  try {
    snap = localStorage.getItem(key);
    if (snap) {
      data = validate(JSON.parse(snap));
      demo = false;
    } else data = fresh(true);
  } catch {
    blocked = true;
    data = fresh(true);
    notice(
      "Yerel kayıt açılamadı. Mevcut veriler korunuyor. Yalnızca örneği kullanabilirsiniz.",
    );
  }
}
function commit(d) {
  validate(d);
  if (!demo) {
    check(
      localStorage.getItem(key) === snap,
      "Başka sekmede değişiklik var. Önce sayfayı yenileyin.",
    );
    const raw = JSON.stringify(d);
    localStorage.setItem(key, raw);
    snap = raw;
  }
  data = d;
  notice("");
  render();
}
function button(a, title, cls = "", off = false) {
  return (
    '<button type="button" data-a="' +
    a +
    '" class="' +
    cls +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    title +
    "</button>"
  );
}
function options(list, selected) {
  return list
    .map(
      (s) =>
        "<option " +
        (selected === s ? "selected" : "") +
        ">" +
        esc(s) +
        "</option>",
    )
    .join("");
}
function table(head, rows) {
  return rows.length
    ? '<div class="scroll"><table><thead><tr>' +
        head.map((x) => "<th>" + x + "</th>").join("") +
        "</tr></thead><tbody>" +
        rows.join("") +
        "</tbody></table></div>"
    : "<p>Henüz gösterilecek kayıt yok.</p>";
}
function visible() {
  return data.lots.filter(
    (l) =>
      (!area || area === l.area) &&
      [l.plant, l.code, l.area]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(query.toLocaleLowerCase("tr")),
  );
}
function stock() {
  const list = page === 0 ? data.lots.slice(-5).reverse() : visible();
  return table(
    ["Tür / Parti", "Konum", "Boy", "Stok", ""],
    list.map((l) => {
      const n = left(data, l);
      return (
        "<tr><td>" +
        esc(l.plant) +
        "<small>" +
        l.code +
        "</small></td><td>" +
        esc(l.area) +
        "</td><td>" +
        l.cm +
        ' cm</td><td><span class="badge">' +
        n +
        " adet</span></td><td>" +
        (page === 1 ? button("edit:" + l.code, "Düzenle") + " " : "") +
        button("move:" + l.code, "Hareket") +
        " " +
        button("qr:" + l.code, "QR") +
        " " +
        button("sale:" + l.code, "Satış", "primary", !n) +
        "</td></tr>"
      );
    }),
  );
}
const landscape =
  '<svg viewBox="0 0 420 185" aria-hidden="true"><circle cx="316" cy="54" r="37" fill="#f4c76a"/><path fill="#518353" d="M0 185Q154 30 420 103V185"/><path fill="#244d33" d="M0 185Q142 151 420 83V185"/><g fill="none" stroke="currentColor" stroke-width="2"><path fill="#336643" d="M82 154V93L149 38L283 60L346 107V149L214 167Z"/><path d="M82 93L214 108L149 38M214 108V167M214 108L346 107M192 45L256 108V160M238 52L301 108V154M149 38V99M123 158V114L173 121V163M148 118V160M82 93L214 108"/><path d="M0 159Q180 132 420 184M29 182Q255 138 420 135M351 177L420 156M390 142V80Q354 88 390 113Q423 75 390 80M49 156V107Q14 108 49 133Q82 99 49 107"/></g></svg>';
const stats = (items) =>
  '<div class="stats">' +
  items
    .map(
      ([name, value]) =>
        '<div class="stat"><small>' +
        name +
        "</small><strong>" +
        value +
        "</strong></div>",
    )
    .join("") +
  "</div>";
function render() {
  $("mode").textContent = demo
    ? "Demo · Örnek veriler"
    : "Kendi fidanlığım · Yerel";
  $("switch").textContent = demo ? "Kendi fidanlığıma geç" : "Demoyu aç";
  $("switch").disabled = blocked;
  $("nav").innerHTML = tabs
    .map(
      (x, i) =>
        '<button aria-current="' +
        (i === page) +
        '" data-a="nav:' +
        i +
        '">' +
        x +
        "</button>",
    )
    .join("");
  const total = sum(data.lots.map((l) => left(data, l))),
    sales = data.moves.filter((m) => m.kind === "sale");
  const revenue = sum(sales.map((m) => m.price * m.qty));
  const title = (control) =>
    '<div class="row"><h1>' + tabs[page] + "</h1>" + control + "</div>";
  const newLot = button("lot", "＋ Parti ekle", "primary");
  let html = "";
  if (page === 0) {
    html =
      '<div class="hero">' +
      landscape +
      "<h1>" +
      (demo ? "Fidanlık yönetimi demosu" : "Fidanlığım") +
      "</h1><p>" +
      (demo
        ? "Zeytin satırında Satış’a basıp 5 adetlik satış kaydedin. Stok 300’den 295’e iner. Demo işlemleri geçicidir ve Aselstor hesabınıza kaydedilmez."
        : "Stoklarınızı ve satışlarınızı bu cihazda yönetin.") +
      '</p><div class="actions">' +
      newLot +
      button("nav:1", "Tüm stoklar") +
      "</div></div>" +
      stats([
        ["Mevcut fidan", total.toLocaleString("tr")],
        ["Stoklu parti", data.lots.filter((l) => left(data, l) > 0).length],
        ["Toplam satış", tl(revenue)],
      ]) +
      '<section><div class="row"><h2>Son eklenen partiler</h2>' +
      button("nav:4", "Hareketleri gör →") +
      "</div>" +
      stock() +
      "</section>";
  } else if (page === 1) {
    html =
      title(newLot) +
      '<section><div class="row"><div class="actions"><input type="search" id="search" aria-label="Stok ara" placeholder="Tür veya kod ara" value="' +
      esc(query) +
      '"><select aria-label="Konum" id="area"><option value="">Tüm konumlar</option>' +
      options(data.areas, area) +
      '</select></div><div class="actions">' +
      button("print", "QR etiketleri bas") +
      button("csv", "Tüm stoku indir") +
      '</div></div><div id="rows">' +
      stock() +
      "</div></section>";
  } else if (page === 2 || page === 3) {
    const places = page === 2,
      list = places ? data.areas : data.plants;
    html =
      title(
        button(
          places ? "area" : "plant",
          places ? "＋ Konum ekle" : "＋ Tür ekle",
          "primary",
        ),
      ) +
      '<div class="cards">' +
      list
        .map((s) => {
          const lots = data.lots.filter(
              (l) => s === (places ? l.area : l.plant),
            ),
            n = sum(lots.map((l) => left(data, l)));
          return (
            '<div class="card"><strong>' +
            esc(s) +
            '</strong><div class="bar"><div style="width:' +
            (100 * n) / (total || 1) +
            '%"></div></div>' +
            n +
            " adet · " +
            lots.length +
            " parti</div>"
          );
        })
        .join("") +
      "</div>" +
      (!list.length ? "<p>İlk sera veya parselinizi ekleyin.</p>" : "");
  } else if (page === 4) {
    html =
      title(button("nav:1", "Stoktan işlem yap", "primary")) +
      stats([
        ["Satış sayısı", sales.length],
        ["Satılan adet", sum(sales.map((m) => m.qty))],
        ["Satış toplamı", tl(revenue)],
      ]) +
      "<section><h2>Parti hareketleri</h2>" +
      table(
        ["Tarih", "Parti", "İşlem", "Adet", "Birim fiyat", "Tutar"],
        data.moves
          .slice()
          .reverse()
          .map(
            (m) =>
              "<tr><td>" +
              m.date +
              "</td><td>" +
              m.code +
              "</td><td>" +
              kinds[m.kind] +
              "</td><td>" +
              m.qty +
              "</td><td>" +
              (m.price ? tl(m.price) : "—") +
              "</td><td>" +
              (m.price ? tl(m.price * m.qty) : "—") +
              "</td></tr>",
          ),
      ) +
      "</section>";
  } else {
    html =
      title("") +
      "<section><h2>Yerel yedek</h2><p>Veriler yalnızca bu tarayıcıda tutulur. Dosyanın yerini değiştirmeden veya tarayıcı verisini silmeden önce JSON yedeği alın. Yedek şifrelenmez.</p>" +
      (demo
        ? "<p>Yedeklemek için kendi fidanlığınıza geçin.</p>"
        : '<div class="actions">' +
          button("backup", "Yedeği indir", "primary") +
          button("restore", "Yedekten yükle") +
          "</div>") +
      "</section>";
  }
  $("view").innerHTML = html;
  if (page === 1) {
    $("search").oninput = (e) => {
      query = e.target.value;
      $("rows").innerHTML = stock();
    };
    $("area").onchange = (e) => {
      area = e.target.value;
      $("rows").innerHTML = stock();
    };
  }
}
function modal(title, html, save, caption = "Kaydet") {
  $("title").textContent = title;
  $("fields").innerHTML = html;
  $("submit").textContent = caption;
  $("error").textContent = "";
  action = save;
  dlg.showModal();
}
$("close").onclick = () => dlg.close();
$("form").onsubmit = (e) => {
  e.preventDefault();
  try {
    action(Object.fromEntries(new FormData(e.target)));
    dlg.close();
  } catch (err) {
    $("error").textContent = err.message;
  }
};
function input(name, title, attrs = 'maxlength="90"') {
  return (
    "<label>" +
    title +
    '<input name="' +
    name +
    '" required ' +
    attrs +
    "></label>"
  );
}
const num = 'type="number" min="1" step="1" max="9999999"';
function pick(name, title, values) {
  return values.length
    ? "<label>" +
        title +
        '<select name="' +
        name +
        '">' +
        options(values) +
        "</select></label>"
    : input(name, title);
}
function download(name, s) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(
    new Blob([s], {
      type: name.endsWith("csv")
        ? "text/csv;charset=utf-8"
        : "application/json",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function print(lots) {
  check(lots.length, "Etiket için stoklu bir parti seçin.");
  $("paper").innerHTML = lots
    .map((l) => {
      const qr = QR.create(l.code, { errorCorrectionLevel: "M" }).modules;
      let path = "";
      qr.data.forEach((v, i) => {
        if (v)
          path +=
            "M" +
            ((i % qr.size) + 4) +
            " " +
            (Math.floor(i / qr.size) + 4) +
            "h1v1h-1z";
      });
      return (
        '<article><svg viewBox="0 0 ' +
        (qr.size + 8) +
        " " +
        (qr.size + 8) +
        '"><path d="' +
        path +
        '"/></svg><div><b>' +
        esc(l.plant) +
        "</b><br>" +
        l.code +
        "<br>" +
        l.cm +
        " cm · " +
        esc(l.area) +
        "</div></article>"
      );
    })
    .join("");
  window.print();
}
function navigate(n) {
  page = n;
  query = area = "";
  notice("");
  render();
}
$("switch").onclick = () => {
  try {
    if (demo) {
      const stored = localStorage.getItem(key);
      const next = stored ? validate(JSON.parse(stored)) : fresh();
      snap = stored;
      demo = false;
      data = next;
      commit(data);
    } else {
      demo = true;
      data = fresh(true);
    }
    if (location.protocol.startsWith("http"))
      history.replaceState(
        null,
        "",
        location.pathname + (demo ? "?demo=1" : ""),
      );
    navigate(0);
  } catch {
    demo = true;
    data = fresh(true);
    navigate(0);
    notice("Yerel kayıt açılamadı. Tarayıcı depolama izinlerini kontrol edin.");
  }
};
$("restore").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    check(f.size <= 20000000, "Yedek en fazla 20 MB olabilir.");
    const d = validate(JSON.parse(await f.text()));
    if (demo) return;
    modal(
      "Yedeği geri yükle",
      "<p>" +
        d.lots.length +
        " parti ve " +
        d.moves.length +
        " hareket mevcut kayıtların yerini alacak. Önce mevcut yedeğiniz indirilecek.</p>",
      () => {
        download("onceki-kayitlar.json", JSON.stringify(data));
        commit(d);
      },
      "Kayıtları değiştir",
    );
  } catch {
    notice("Geçersiz veya çok büyük yedek. Mevcut kayıtlar korunuyor.");
  }
};
document.addEventListener("click", (e) => {
  const raw = e.target.closest("[data-a]")?.dataset.a;
  if (!raw) return;
  const [a, id] = raw.split(":");
  const lot = data.lots.find((l) => l.code === id);
  try {
    if (a === "nav") navigate(Number(id));
    if (a === "plant" || a === "area")
      modal(
        a === "plant" ? "Tür ekle" : "Sera veya parsel ekle",
        input("name", "Ad"),
        (v) =>
          commit(add(data, a === "plant" ? "plants" : "areas", v.name.trim())),
      );
    if (a === "lot")
      modal(
        "Yeni parti",
        input(
          "code",
          "Parti kodu",
          'maxlength="32" placeholder="Örn. ZY-101"',
        ) +
          pick("plant", "Tür", data.plants) +
          pick(
            "area",
            data.areas.length ? "Konum" : "İlk sera veya parselin adı",
            data.areas,
          ) +
          input("qty", "Fidan adedi", num) +
          input("cm", "Boy (cm)", num),
        (v) => {
          let next = data;
          if (!next.areas.length) next = add(next, "areas", v.area.trim());
          if (!next.plants.length) next = add(next, "plants", v.plant.trim());
          commit(
            add(next, "lots", {
              code: v.code.trim(),
              plant: v.plant.trim(),
              area: v.area.trim(),
              qty: Number(v.qty),
              cm: Number(v.cm),
            }),
          );
          navigate(1);
        },
      );
    if (a === "edit") {
      modal(
        "Parti · " + lot.code,
        "<p>" +
          esc(lot.plant) +
          " · Tüm partinin güncel konum ve boy bilgisi</p>" +
          '<label>Konum<select name="area">' +
          options(data.areas, lot.area) +
          "</select></label>" +
          input("cm", "Boy (cm)", num + ' value="' + lot.cm + '"'),
        (v) => {
          commit({
            ...data,
            lots: data.lots.map((l) =>
              l === lot ? { ...l, area: v.area, cm: Number(v.cm) } : l,
            ),
          });
          navigate(1);
        },
      );
    }
    if (a === "sale" || a === "move") {
      const sale = a === "sale";
      modal(
        (sale ? "Satış" : "Stok hareketi") + " · " + lot.code,
        "<p>" +
          esc(lot.plant) +
          " · " +
          left(data, lot) +
          " adet mevcut</p>" +
          (sale
            ? ""
            : '<label>İşlem<select name="kind"><option value="in">Stok girişi</option><option value="loss">Fire</option></select></label>') +
          input("qty", "Adet", num) +
          (sale
            ? input(
                "price",
                "Birim fiyat (TL)",
                'inputmode="decimal" placeholder="125,50"',
              )
            : ""),
        (v) =>
          commit(
            add(data, "moves", {
              code: id,
              kind: sale ? "sale" : v.kind,
              qty: Number(v.qty),
              price: sale ? money(v.price.trim()) : 0,
              date: today(),
            }),
          ),
      );
    }
    if (a === "qr") print([lot]);
    if (a === "print") print(visible().filter((l) => left(data, l) > 0));
    if (a === "backup")
      download("aselstor-" + today() + ".json", JSON.stringify(data));
    if (a === "restore") $("restore").click();
    if (a === "csv") download("stok-" + today() + ".csv", csv(data));
  } catch (err) {
    notice(err.message);
  }
});
load();
render();
