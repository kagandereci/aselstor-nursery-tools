# Aselstor Nursery Tools

Fidanlık listelerinde boy ve gövde çapı ölçülerini düzenler, geçersiz CSV kayıtlarını ayırır ve cihazda QR üretir. Kurulumdan sonra internet bağlantısı gerekmez.

## Deneme

Node.js 20 veya üzeriyle proje klasöründe çalıştır.

```sh
npm ci --ignore-scripts
npm test
npm run demo
```

[Örnek liste](examples/plants.csv) iki doğru kayıt ve ters yazılmış bir aralık içerir. İlk geçerli kodun QR görseli examples/preview.svg dosyasına yazılır. Yeni deneme aynı dosyanın üzerine yazar. Kendi dosyanı denemek için `npm run demo -- liste.csv` kullan. QR içeriğini etiketi okutan herkes görebilir.

| Girdi | Sonuç |
|---|---|
| 1,5-2 m | 150–200 cm |
| 8-12 mm | 0,8–1,2 cm |
| 80 cm – 1 m | 80–100 cm |
| 50-10 cm | REVERSED_RANGE |
| 20-30 | MISSING_UNIT |

CSV dosyasını UTF-8 olarak kaydet. Sütun başlıkları kod, boy ve çap olabilir. Kod ve en az bir ölçü gereklidir. Varsayılan ayırıcı noktalı virgüldür. Virgül veya sekme için validateCsv işlevinin ikinci parametresini kullan. Tekrarlanan kodlarda ilk satır esas alınır. Hata listesindeki kayıt numarasına başlık dahildir, boş satırlar sayılmaz. Hatalı kayıtları düzelttikten sonra tekrar kontrol et. Araç veri tabanına yazmaz.

Ölçülerde mm, cm, m, in ve ft desteklenir. Nokta ve virgül ondalık ayırıcıdır. Binlik ayırıcı kullanma. [Kod örnekleri ve sınırlar](README.md) · [MIT lisansı](LICENSE)
