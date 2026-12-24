# Aselstor Community Edition 0.1.1

Tek fidanlık, tek cihaz ve tek kullanıcı için Türkçe stok ve satış uygulaması. Yalnızca bu sürüm için yazılmıştır. Bulut hesabı ve ticari uygulamayla veri bağlantısı yoktur.

[Canlı demo](https://aselstor-community.brightjam14.chatgpt.site/?demo=1) · [Aselstor.com — ticari platform](https://aselstor.com/) · [ZIP indir](https://github.com/kagandereci/aselstor-nursery-tools/archive/refs/heads/community-edition.zip) · [Katkıda bulun](CONTRIBUTING.md)

**İlk deneme için** örnek fidanlıkta Zeytin satırındaki Satış düğmesine basın. 5 adet satıp stok ve tutarı kontrol edin. Örnek veriler sayfayı yenileyince sıfırlanır. Gerçek kayıtlar için kendi fidanlığınıza geçin ve düzenli JSON yedeği alın. Web sürümü ve yerel sürüm ayrı depolama alanları kullanır.

![Örnek fidanlıkta stok ve satış görünümü](docs/example.png)

## Local-first nursery management

[Interactive demo](https://aselstor-community.brightjam14.chatgpt.site/?demo=1) · [Commercial platform](https://aselstor.com/)

The demo runs the open-source Community Edition with synthetic data. It does not access the commercial platform or its customers.

Single-user nursery inventory, greenhouse and plot management, stock movements, sales and printable QR labels. The interface is in Turkish. Try the demo above or run `python3 start.py` after extracting the ZIP. Stock is stored in your browser profile. Keep regular JSON backups. This independent GPL-3.0-only edition lives on the `community-edition` branch. The default branch contains the separate MIT-licensed Nursery Tools project.

## Bilgisayarda çalıştırma

1. ZIP dosyasını bir klasöre çıkarın. Python 3 yüklü bilgisayarda Windows için Baslat.cmd, macOS için Baslat.command dosyasını açın. Terminalden aynı klasörde Windows'ta `py -3 start.py`, macOS ve Linux'ta `python3 start.py` kullanılabilir.
2. Tarayıcı açılmazsa http://127.0.0.1:48173/ adresine gidin. Bu sayfayı yalnızca kendi bilgisayarınız açabilir. Kapatmak için terminalde Ctrl+C kullanın.
3. Örnekte Zeytin satırında Satış'a basın. 5 adet ve 125,50 TL girin. 300 adetlik stok 295'e iner. Satış ve hareketler ekranında 627,50 TL görünür.
4. Kendi fidanlığıma geç düğmesiyle ayrı kayıtlara geçin. Tür ekleyin veya listeden seçin. İlk partiye kod, sera veya parsel adı, adet ve cm cinsinden boy girin.
5. Stok ekranındaki Düzenle ile tüm partinin konumunu veya boyunu güncelleyin. Hareket ile giriş ve fire kaydedin. Parti kodları benzersiz olmalıdır.
6. QR, parti kodunu içerir. A4 baskıda tarayıcı üst ve alt bilgilerini kapatın. Toplu baskıda filtreye uyan her stoklu parti için bir etiket üretilir.
7. Yedekler ekranından düzenli JSON yedeği alın. Geri yükleme mevcut listenin tamamını değiştirir. Önce kendi yedeğinizi kaydettiğinizi kontrol edin. CSV yalnızca stok özetidir.

## Verilerinizi koruyun

Uygulama aynı tarayıcı profili ve adreste yerel depolama kullanır. Tarayıcı verilerini silmek kayıtları siler. Gizli pencere veya eşzamanlı birden fazla sekme kullanmayın. Yedekler şifrelenmez. Müşteri bilgileri girmeyin. Örnek kayıtlar geçicidir. Bir satışın faturası, iadesi ve muhasebesi bu sürümün kapsamı dışındadır. Kritik stoklarınız için tek kayıt kaynağı olarak kullanmadan önce yedekten dönüşü deneyin.

Kurulum istemeyen deneme için dist/Aselstor-Community.html dosyası destekleyen tarayıcılarda doğrudan açılabilir. Dosya modunun depolama davranışı tarayıcıya bağlıdır. Dosya modu ile başlatıcı farklı kayıtlara erişir. Aralarında JSON yedeğiyle geçiş yapın.

## Geliştirme

Node.js 22 veya 24 ile proje klasöründe `npm ci`, `npm test` ve `npm run build` çalıştırın. Hazır dosyayı kullanmak için Node.js gerekmez. Testlerde yalnızca sentetik veriler kullanın. Hata bildirimlerinde gerçek stok dosyası paylaşmayın.

## Lisans

Bu paketin özgün kodu GPL-3.0-only koşullarıyla sunulur. Tam metin LICENSE dosyasındadır. Bağımlılık lisansları HTML dosyasında yer alır. Bu lisans ayrı ticari uygulamayı kapsamaz ve Aselstor markasını kullanma izni vermez.
