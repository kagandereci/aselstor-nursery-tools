export function check(ok, msg = "Geçersiz yedek veya kayıt.") {
  if (!ok) throw Error(msg);
}
function label(s) {
  check(
    typeof s === "string" &&
      s.trim() === s &&
      s.length > 0 &&
      s.length <= 90 &&
      !/[;"\x00-\x1f]/.test(s) &&
      !/^[=+@-]/.test(s),
    "Alanları doldurun. Noktalı virgül, çift tırnak veya formül kullanmayın.",
  );
}
function positive(n) {
  return Number.isSafeInteger(n) && n > 0 && n <= 9999999;
}
export const left = (d, l) =>
  l.qty +
  d.moves.reduce(
    (sum, m) =>
      m.code !== l.code ? sum : sum + (m.kind === "in" ? m.qty : -m.qty),
    0,
  );
export function validate(d) {
  check(
    d?.v === 1 &&
      ["areas", "plants", "lots", "moves"].every((k) => Array.isArray(d[k])),
  );
  for (const list of [d.areas, d.plants, d.lots.map((l) => l.code)]) {
    list.forEach(label);
    check(
      new Set(list.map((x) => x.toLocaleLowerCase("tr"))).size === list.length,
      "Aynı isim veya kod zaten mevcut.",
    );
  }
  const counts = new Map();
  for (const l of d.lots) {
    check(
      /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(l.code),
      "Parti kodu için en fazla 32 karakter, İngilizce harf, sayı, nokta, alt çizgi veya tire kullanın.",
    );
    check(
      d.plants.includes(l.plant) && d.areas.includes(l.area),
      "Tür veya yer bulunamadı.",
    );
    check(
      positive(l.qty) && positive(l.cm) && l.cm <= 15000,
      "Adet ve boy pozitif tam sayı olmalı. Boy en fazla 15.000 cm olabilir.",
    );
    counts.set(l.code, l.qty);
  }
  let revenue = 0;
  for (const m of d.moves) {
    check(
      counts.has(m.code) &&
        positive(m.qty) &&
        ["in", "sale", "loss"].includes(m.kind),
      "Parti veya miktar geçersiz.",
    );
    check(
      typeof m.date === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(m.date) &&
        new Date(m.date).toISOString().startsWith(m.date),
    );
    if (m.kind === "sale") {
      check(positive(m.price), "Fiyat 0,01–99.999,99 TL aralığında olmalı.");
      revenue += m.qty * m.price;
      check(Number.isSafeInteger(revenue), "Toplam tutar sınırı aşıldı.");
    } else check(m.price === 0);
    const next = counts.get(m.code) + (m.kind === "in" ? m.qty : -m.qty);
    check(next >= 0, "Stok yetersiz.");
    check(next <= 9999999, "Parti sınırı aşıldı.");
    counts.set(m.code, next);
  }
  return d;
}
export function add(d, key, item) {
  check(["plants", "areas", "lots", "moves"].includes(key));
  return validate({ ...d, [key]: [...d[key], item] });
}
export function money(raw) {
  check(/^\d+([.,]\d{1,2})?$/.test(raw), "Fiyatı 125,50 biçiminde girin.");
  const [a, b = ""] = raw.split(/[.,]/);
  return Number(a) * 100 + Number(b.padEnd(2, "0"));
}
export function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function fresh(demo = false) {
  const d = {
    v: 1,
    areas: [],
    plants: [
      "Zeytin",
      "Lavanta",
      "Defne",
      "Biberiye",
      "Erguvan",
      "Manolya",
      "Limon",
      "Mavi ladin",
    ],
    lots: [],
    moves: [],
  };
  if (demo) {
    d.areas = ["Sera 1", "Sera 2", "Kuzey parseli"];
    d.lots = [
      [0, 2, 150, 320],
      [1, 0, 35, 450],
      [2, 1, 80, 186],
      [3, 0, 25, 72],
      [4, 2, 180, 125],
    ].map(([i, a, cm, qty]) => ({
      plant: d.plants[i],
      area: d.areas[a],
      code: "FD-00" + (i + 1),
      cm,
      qty,
    }));
    d.moves = [
      { kind: "sale", qty: 20, price: 18500, code: "FD-001", date: today() },
      { kind: "sale", qty: 50, price: 4250, code: "FD-002", date: today() },
    ];
  }
  return validate(d);
}
export function csv(d) {
  validate(d);
  return (
    "\ufeff" +
    [
      "Kod;Tür;Konum;Boy (cm);Kalan adet",
      ...d.lots.map((l) =>
        [l.code, l.plant, l.area, l.cm, left(d, l)].join(";"),
      ),
    ].join("\r\n")
  );
}
