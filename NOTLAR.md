# Popeye Burger — v0.02

Popeye dört siparişi hazırlar. Dümen simgeli tabağı önce tamamlamak 1200 ek puan verir. Öncelik her teslimatta değişir. Dört tabak tamamlanınca yeni rıhtıma geçilir.

## Kontroller
- Oklar, WASD veya sol yön takımı. Merdiven hizasında yukarı veya aşağı.
- Sağ Ispanak düğmesi, J veya boşluk. P ve Esc duraklatır. O tarayıcıda yatay tam ekran açar. Enter menüden başlatır ve bölüm kartını geçer.
- Ses düğmesi sırasıyla müziği, bütün sesleri kapatır, ardından hepsini açar.
- Android geri tuşu pencere kapatır veya duraklatır. Menüde 2 saniye içinde iki basış çıkış yapar.
- Rekor, ses ve dil yerel kayıtta tutulur.

## Sayılar
1280×720, 16:9, saniyede 60 sabit adım. 46 FPS altındaki uzun yavaşlamada parçacık sayısı 7'den 2'ye iner, sarsıntı ve yumuşatma kapanır. Efekt havuzu 80.
Başlangıç 3 can, her 20000 puanda 1 ek can. Hasar sonrası 3 saniye koruma. Temas sınırı 30×38 piksel eksen farkı. Bölüm başına 3 kutu, 5 saniye güç, 0,23 saniye poz, hız çarpanı 1,25. Yürüme 226, tırmanma 177 piksel/sn. Merdiven yardımı 28 piksel ve 0,16 saniye.
Her 16 saniyede 7 saniyelik ödül. Çapa 400, pipo 600, kutu +1, kese 1000. Bölüm kartı 2,8 ve kutlama 2,2 saniye.
Dört sütun, altı katman. Yukarıdan aşağıya ekmek, marul, peynir, köfte, domates ve alt ekmek. 148 piksel genişlik, dört eşit parça. Parça 15, düşüş 100, yolcu sayısının karesi × 250 ek puan, yolcu başına 1 ek kat, düşüş 515 piksel/sn. Tam tabak 800. Düşmanlar 4 saniye sonra döner.
Geçiş reklamı aralığı 110 saniye, ödül sonrası 45 saniye sessiz süre. Başlangıç kartında isteğe bağlı +1 kutu, oyun sonunda oyun başına bir kez +1 can. Tarayıcı ödülleri anında verilir.

## Düşmanlar
Tür | Açılış | Yatay | Merdiven | Puan | Davranış
---|---|---|---|---|---
0 | 1 | 68 | 60 | 250 | Sakallı takipçi
1 | 2 | 117 | 39 | 320 | Yengeç 145 piksel önünü keser
2 | 4 | 87 | 77 | 420 | Yılan balığı sinüsle hızlanır
3 | 7 | 98 | — | 500 | Yarasa katlar arasında uçar

Hız bölüm başına %2,6 artar, üst sınır 1,85 kat. Rota seçiminde 0–85 piksel rastgele maliyet eklenir.

## Bölüm biçimi
js/config.js içindeki designs satırı merdiven dizgesi, sütun düzeni numarası ve düşman dizgesidir. Örneğin '0258 146 0378 258 047', 0, '00' altı katlı ilk bölümdür. Boşluklar kat aralarını ayırır. Her rakamın x değeri 224 + 104 × rakamdır. Katlar 138–552 arasında eşit aralıklıdır. Tabaklar sütunlarla aynı x değerinde, ilk malzeme y=660, katman aralığı 12. Dar bölümlerde bazı katmanlar aynı katta başlar. 24 kayıt sonrasında bölüm numarasıyla tohumlanan üretici 4–6 kat, kat arası 3 merdiven ve en fazla 9 düşman seçer.

## AdMob
Android manifestine yalnız uygulama kimliği yazılır. Reklam birimlerini js/ads.js yapılandırmadan okur.

Alan | Kimlik
---|---
appId | ca-app-pub-7983529419004158~9867448703
interstitialId | ca-app-pub-7983529419004158/9021270895
rewardedId | ca-app-pub-7983529419004158/1988958682
rewardedInterstitialId | ca-app-pub-7983529419004158/1919153419

## Geçmiş

v0.02 — Popeye hareketleri, ıspanak pozu, darbe ve hamburger kutlaması eklendi. Kapak, simge ve reklam kimlikleri yenilendi. Bölüm başındaki +1 kutu için ödüllü geçiş, devam için ödüllü video kullanılır.

v0.01 — İlk sürüm. Özgün aşçı, liman siparişleri, 16 dil, Android hazırlığı ve tarayıcı kontrolü. AdMob kimlikleri boş. Android paketi üretilmedi.
