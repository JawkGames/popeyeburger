# Popeye Burger

Bağımsız proje, paket com.jawk.popeyeburger. Oyuncu kırmızı bandanalı liman aşçısıdır. Başka projelerin dosyalarını değiştirme.

## Çalışma
- Ana dal main. Her değişiklikte js/config.js içindeki surum değerini artır. Android versionName başına v eklenir.
- Android derlemesi yalnız açık istekle. Dört gerçek reklam kimliği tamamlanmadan dağıtım yapma. main gönderimi derleme başlatmaz.
- Özel depoda RawGitHack oturum açamaz. Yerel önizleme için kökte python -m http.server 8000 çalıştır.
- Sözdizimi için her JS ve MJS dosyasına node --check uygula. İstendiğinde Chromium ve Python Playwright kurulu ortamda sh tools/check.sh kullan.
- Kaynak görseller assets/src içinde kalır. ImageMagick ve Node ile node tools/sprites.mjs çalıştır. Üretilen atlasları da sürüm kontrolüne al.

## Dosya haritası
- index.html yükleme ve ekran oranı, lib Phaser dağıtımı.
- js/main.js Phaser sahnesi, çizim, klavye, dokunma ve paneller.
- js/game.js ortak hareket, rota, fizik, puan, efekt havuzu.
- js/config.js sürüm, reklamlar, denge, düşmanlar ve bölüm verisi.
- js/languages.js ve i18n.js dil listesi ve metinler. save.js yerel kayıt.
- js/audio.js ses, platform.js uygulama tespiti, ads.js reklam yönetimi.
- scripts/hazirla.js Android hazırlığı. .github/workflows/derle.yml elle, mobil dalı veya mobil-* etiketiyle çalışır.
