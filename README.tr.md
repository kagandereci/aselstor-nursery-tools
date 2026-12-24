# Aselstor Nursery Tools

**Aselstor Community Edition** · [Canlı demo](https://aselstor-community.brightjam14.chatgpt.site/?demo=1) · [Kaynak kodu](https://github.com/kagandereci/aselstor-nursery-tools/tree/community-edition) · [Aselstor.com ticari platformu](https://aselstor.com/)

Demo, GPLv3 lisanslı Community Edition’ı örnek verilerle çalıştırır. Ticari platformun müşteri verilerine bağlanmaz.

Fidanlık listelerinde boy ve gövde çapı ölçülerini düzenler, geçersiz CSV kayıtlarını ayırır ve cihazda QR üretir. Kurulumdan sonra internet bağlantısı gerekmez.

[Stok listesini kontrol et](https://aselstor-nursery-tools.brightjam14.chatgpt.site/#stock) · [QR etiketi yazdır](https://aselstor-nursery-tools.brightjam14.chatgpt.site/#qr) · [Kullanım deneyimini paylaş](https://github.com/kagandereci/aselstor-nursery-tools/issues/new?template=experience.md)

![Aselstor Nursery Tools · CSV](docs/stock.png)

## Stok aktarımı

[Aracı aç](https://aselstor-nursery-tools.brightjam14.chatgpt.site/) ve örnekteki Biberiye miktarını düzelt. Excel’den başlıklarla birlikte yapıştır veya UTF-8 CSV aç. Tür ve Adet zorunlu. En fazla 1.000 parti ve 256.000 bayt desteklenir. Aselstor’da tanımlı tür adlarını satır satır yapıştırarak isteğe bağlı eşleştirme yapabilirsin. Firma hesabına bağlanmaz.

Boş birim adet, boş aşama SATISA_HAZIR olur. Tekrarlar işaretlenir ve dosyada tutulur. Hatalı satırlar dışarıda kalır. Çıktıyı kontrol edip Aselstor’da Toplu Fide Girişi ekranından doğru konumu seçerek yükle. Önce küçük bir örnekle dene. Hesabındaki türler ve yetkiler son kabulü belirler.

QR etiketleri sekmesi ayrı kod ve ölçü listesini kullanır.

## Kurulum gerektirmeyen etiket aracı

[Çevrimdışı aracı indir](https://github.com/kagandereci/aselstor-nursery-tools/raw/refs/heads/main/dist/Aselstor-Nursery-Tools.html) ve kaydettiğin HTML dosyasını tarayıcıda aç. Tarayıcı kaynak metni gösterirse dosyayı .html uzantısıyla kaydet. Örneği dene veya **Dosya aç** ile UTF-8 CSV seç. Hataları metin alanında düzeltip **Kontrol et** düğmesine bas. Sadece geçerli kayıtları indir veya A4’e yazdır. Tarayıcının baskı üst ve alt bilgilerini kapat. Toplu baskıdan önce bir etiketi telefonla okut.

Tek dosyada en fazla 200 kayıt ve 256.000 bayt desteklenir. QR yalnızca özgün fidan kodunu içerir. CSV çıktısı santimetre kullanır. Formül gibi başlayan kodların önüne güvenlik için tek tırnak eklenir. Baştaki sıfırları korumak için kod sütununu elektronik tabloya metin olarak aktar. İndirilen dosyalar ve tarayıcı form geçmişi cihazda kalabilir.

Geliştiriciler kurulumdan sonra `npm run build` ile aynı dosyayı dist klasöründe oluşturabilir.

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
