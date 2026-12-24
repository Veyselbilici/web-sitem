# Web Sitem

Veysel Bilici'nin kişisel sitesi. İsim ve alan adı henüz kesinleşmedi, "Web Sitem" geçici addır.

## İçerik

- `index.html`: Tek dosyalık site (HTML, CSS ve JavaScript bir arada). Türkçe ve İngilizce.
- `assets/`: Uygulama ikonları, mağaza ekran görüntüleri ve tanıtım videoları.

## Yerelde açmak

Bir klasörden basit bir sunucu başlatıp tarayıcıda açın:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## Sayfalar

- `/` ana sayfa: giriş, ürünler, mühendislik, süreç, ekranlar, iletişim
- `#hakkimda`: hakkımda, deneyim, eğitim
- `#jellychop`, `#zinglo`, `#memurol`, `#camella`, `#tadfit`, `#periyodoz`, `#zartzurt`, `#falio`: uygulama detayları

## Notlar

- Hakkımda sayfasındaki "Kod aktivitesi" ve "Teknoloji dağılımı" grafikleri örnek veriyle çalışıyor ("temsili" etiketli). Gerçek verilerle değiştirilmeli. İlgili veriler `index.html` içinde `MIX` sabitinde ve `renderDash` fonksiyonunda.
- Ctrl+K / ⌘K hızlı menüyü açar.
- Yayında: https://veyselbilici.github.io/web-sitem/ (`main` dalına her gönderimde kendiliğinden güncellenir).
- `assets/vendor/`: kaydırma (Lenis) ve QR kütüphaneleri; dış CDN kullanılmaz.
- `404.html`: bulunamayan adresler için sayfa; yanlış yazılmış uygulama adlarını doğru sayfaya götürür.

## Uygulama paylaşım sayfaları

Her uygulamanın kendi paylaşım linki var: `https://veyselbilici.github.io/web-sitem/<id>/` (ör. `/memurol/`).
Bu sayfa WhatsApp, iMessage, Telegram, X ve LinkedIn'de o uygulamanın kendi önizlemesini (ikon, ad, "ücretsiz") gösterir
ve ziyaretçiyi sitedeki ürün sayfasına götürür. Orada iPhone'da App Store, Android'de Google Play öne çıkar; masaüstünde iki mağaza ve QR kod görünür.

İkinci link doğrudan indirme linkidir: `/<id>/indir/` (ör. `/memurol/indir/`). Telefonda siteyi hiç göstermeden iPhone'u App Store'a, Android'i Google Play'e götürür; kendi önizlemesi ("Ücretsiz indir") vardır. Masaüstünde iki mağaza butonu ve QR olan küçük bir indirme kartı açılır.

Yeni uygulama eklendiğinde veya uygulama bilgisi değiştiğinde: `node tools/build-share-pages.js`
(`<id>/index.html`, `<id>/indir/index.html`, `assets/og/<id>.jpg` ve `assets/og/<id>-indir.jpg` dosyalarını yeniden üretir; önizleme görselleri için Playwright gerekir).

## Tarayıcıda oynanan oyun

`APPS` içinde `web` alanı olan uygulamada (Jelly Chop) "Tarayıcıda oyna" düğmesi çıkar; oyun sayfanın üstünde bir pencerede açılır. Oyunun kendisi bu depoda değil, `https://jelly-chop.web.app/play/` adresindedir, orası güncellenince burada da güncel olur.
Oyun Google Play'de yayında. App Store'da da yayınlanınca `ios` alanını doldurup `node tools/build-share-pages.js jellychop` çalıştırmak yeter: indirme düğmeleri, QR ve paylaşım metinleri kendiliğinden mağazaya döner.
