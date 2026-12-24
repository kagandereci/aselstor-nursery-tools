# Community Edition katkıları

Bu dalda Aselstor Community Edition geliştirilir. Nursery Tools ayrı bir uygulamadır. Değişikliklerinizi `community-edition` dalından başlatıp aynı dala gönderin. Bu dalın lisansı GPL-3.0-only.

1. Node.js 22 veya 24 ile `npm ci --ignore-scripts` çalıştırın.
2. Değişen stok ve satış kuralları için test ekleyin. `node test/stock.test.js` ve `npm run build` çalıştırın.
3. Arayüz değişikliklerinde geçici örnek fidanlıkta satış ve QR baskısını deneyin. Üretilen HTML dosyasını güncelleyin.
4. Hata bildirimlerinde tarayıcıyı, beklediğiniz sonucu ve hatayı oluşturacak örnek adımları belirtin. Gerçek firma, parti, müşteri ve yedek verisi paylaşmayın.
