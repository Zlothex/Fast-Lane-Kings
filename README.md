# Fast Lane Kings: Ultimate Edition

Tarayıcıda çalışan 3D araba yarışı. PC'de klavye veya oyun kolu, telefonda dokunmatik tuşlarla oynanır. Kurulum gerekmez.

![Şehir](docs/ekran.jpg)
![Köprü](docs/kopru.jpg)
![Kariyer yarışı](docs/kariyer.jpg)
![Harita](docs/harita.jpg)

## İçindekiler

- **Serbest gezinti:** açık harita, GPS, benzinlik, tamirci, yarış noktaları, radarlar, 15 gizli taç
- **Araba galerisi:** şimdilik kapalı, yakında açılacak
- **Tam oyun kolu desteği:** menüler dahil, titreşim ve tuş ayarı
- **Kariyer:** 500 dolar ve bir Cingöz 124 ile başla; açık haritada 5 bölüm, 30 sokak yarışı ve 5 patron
- **Sokak yarışları:** tur, sprint, drag (vites sende), drift, zamana karşı ve trafikte meydan okunan kapışmalar
- **Dükkânlar:** galeri, ikinci el pazarı, boyacı, modifiyeci, performans atölyesi (motor, turbo, şanzıman, lastik, fren, hafifletme, nitro, gövde)
- **İsimli harita:** 19 semt, 4 köprü, bir tünel; fener, liman, rüzgâr türbinleri, gözlemevi
- **Hızlı yarış:** 12 yarış, 7 rakip
- **Etkinlikler:** zamana karşı, drift, hız tuzağı, eleme
- **Çeteler:** 4 patronu yen, arabalarını kazan
- **Günlük görevler:** her gün üç yeni görev, internet gerekmez
- **Hayalet araba:** en iyi zamanınla yarış
- **Tekrar izleme ve foto modu**
- **Sonsuz yol:** trafik, gece-gündüz döngüsü; yağmur, kar, sis ve fırtına; köprüler ve tüneller
- **Polisten kaç:** barikat, çivili şerit ve helikopterle zorlaşan kovalamaca
- **4 bölge:** sahil, şehir, dağ, çöl
- **14 markasız araba (Pico RS ve Grizzle T6 3.1'de çıkarıldı, sahiplerine para iadesi yapılır):** her birinin kendi motor sesi ve kokpiti var
- **Modifiye:** renk, jant, rüzgârlık, cam filmi, alt neon, plaka yazısı, güçlendirme
- **İkinci el pazarı:** arabanı sat, her gün değişen fırsatları yakala
- **4 kamera:** takip, uzak, kokpit (FPS), kaput
- **Vites:** otomatik ya da manuel (Z / X, oyun kolunda LB / RB, telefonda ekran düğmeleri); güçlü kalkışta patinaj
- **Ayar:** süspansiyon, araç yüksekliği, dört lastik türü, gövde kitleri
- **Beş çete ve bölgeler:** patronu yenince bölge senin olur, yarış kazancın artar
- **İtibar ve şehir şampiyonası:** beş çeteyi yenince açılan dört yarışlık kupa
- **Aranma seviyesi:** kovalamaca uzadıkça artar, barikat ve helikopter gelir; dükkânlarda saklanılır
- **4.4: büyük şehir:** New York, İstanbul ve San Francisco karışımı tek şehir. Yaklaşık 25 km yol, 88 kavşak, 1400'den fazla bina: setli gökdelenler ve neon meydanı, büyük park, dik yokuşlarda renkli evler, cami, taş kule, boğaz, iki asma köprü, vapurlar, karşı yaka
- **4.4: kaldırım:** araba bordürü aşamaz; yalnız dükkân ve benzinlik girişleri açık
- **4.4: yayalar:** yaklaşan arabayı görünce kaçar, kırmızıda karşıya geçer; her birinin kıyafeti ve görünüşü farklı
- **4.4:** şehirde sarı taksiler ve daha yoğun trafik
- **4.3: üç araba:** Cingöz 124 (eski adı Qulvaris 251), MY ve JJ. Üçünün de kendi iç mekânı, kokpiti, göstergeleri ve sesi var; trafik ve rakipler de üçünü kullanır
- **4.3: JJ:** yuvarlak hatlı coupe, bu oyun için sıfırdan modellendi (`tools/jj.py`)
- **4.3: MY:** gövde modeli [VW Beetle 1969](https://sketchfab.com/3d-models/vw-beetle-1969-3d166ec739cb440984cbcd17608675e0), [Matej Ondra](https://sketchfab.com/mianted), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); sadeleştirildi, amblemler ve plakalar çıkarıldı, lambalar ve tamponlar değiştirildi. **Bu satır lisans gereği silinmemelidir**
- **4.3: sürücü:** parmaklı, tırnaklı, direksiyonu kavrayan eller; yeni yüz, saç ve ceket (`tools/body.py`)
- **4.3: araba galerisi açık:** üç araba, test sürüşü ve satın alma
- **4.2: Qulvaris 251:** eski adı 124. Passız, 4 vites, fabrika çıkışı en çok 140 km/sa, 0-100 yaklaşık 18 sn
- **4.2:** iki satırlı arka plaka, krom çerçeveli sarı-kırmızı arka lambalar, geri vites lambası, direksiyonu çeviren sürücü, kokpitte eller
- **4.2: sinyal:** Q sol, F sağ (kolda yön tuşu sol-sağ, dokunmatikte ok düğmeleri); direksiyon toplanınca söner
- **4.2: çarpışma:** araçların ağırlığı, çarpma yönü ve hızı hesaplanır; hafif çarpan araç yola devam eder
- **4.2: şehir:** yayalar, ağaçlar, trafik ışıkları, yaya geçitleri, kafeler, duraklar, banklar, büfeler, çatı panoları; trafik kırmızıda durur
- **4.2: menü:** arkada şehirde giden araba, değişen gün ve hava; duraklatma ekranı aynı düzende. Kariyer doğrudan başlar, diğer modlar şimdilik kapalı
- **4.2: kamera:** önden arkaya bakan yeni görünüm (C ile geçilir)
- **4.2:** ağaçlar zemine oturur, dükkân ve istasyonlar düz yerlere taşındı
- **4.1: motor sesi:** marş, tutuşma, rölanti, gaz, vites geçişi, egzoz patlaması ve kontak kapatma; hepsi oyunda hesaplanır, internetsiz çalışır
- **4.1: yarışlar sırayla açılır:** haritada aynı anda en çok 3 yarış (kariyerde 2). Biten kaybolur, aynı türün sıradaki yarışı başka yerde çıkar
- **4.1: yeni arayüz:** tek tasarım dili, garajda sekmeler, parçayı satın almadan arabada görme, parçaya göre dönen kamera
- **4.1: dokunmatik:** büyük düğmeler, parmağı kaldırmadan sol-sağ ve gaz-nitro arası kayma, dışa bastıkça daha çok kıran direksiyon
- **4.1:** klasik ibreli 124 gösterge paneli, yarışı anında yeniden başlatma (sağ üst düğme, geri tuşu, kolda yukarı yön tuşu), rakiplerde farklı kaput, rüzgârlık, kit, tavan, şerit ve jant
- **4.1: hız:** uzak ağaçlar tek çizimde hazır resimle (impostor), ekran dışındaki araçlar hiç çizilmez; daha hafif araba modeli ve gölge, yolda ve kokpite geçerken takılmaya yol açan geç hazırlık kaldırıldı
- **4.1:** kar ile çöl arasında çayır ve kuru bozkırla doğal geçiş; yollar ve harita aynı
- Yazı tipi: Archivo (SIL Open Font License 1.1)
- **4.0: Qulvaris 124:** oyundaki tek araba artık bu; gerçek 3B model, kırmızı rozetli logo, şeffaf camlar ve iç mekân, B direği, alt aksam, egzoz dumanı, QULVARIS plaka
- **4.0: kaporta modifiyesi:** kaput, tampon, şerit, egzoz, tavan ve far rengi
- **4.0: arşiv:** diğer arabalar silinmedi. `src/data.js` içindeki `ACTIVE` listesine arabanın kimliği eklenince oyuna ve sahiplerinin garajına geri gelir. Galeriyi açmak için aynı dosyada `GALLERY=true`
- **4.0: yeni QULVARIS introsu**
- Araba modeli `models/qulvaris-124.glb`; oyun verisine çevirmek için `tools/pack124.mjs`
- **3.3: yeni görünüm:** karanlık garaj stüdyosu, modern menüler ve ekranlar, gece daha koyu binalar ve daha çok yanan pencere, yağmurda koyu ıslak asfalt ve lamba yansımaları, daha sönük yarış halkaları
- **3.3: dükkânlara içeri sürerek girilir** (modifiye, boya, performans, tamir)
- **3.3: kazada tampon ve kaput kopar**, arabada da eksik görünür; tamirde geri gelir
- **3.2: telefonda akıcılık:** telefonlar varsayılan olarak hafif grafikle açılır, şaderler yükleme ekranında derlenir (oyunda takılma olmaz), sisin arkasındaki yer ve yollar çizilmez
- **3.2: yeni gövdeler:** Yayla 1600 artık 70'lerin kutu sedanı, yeni yerli elektrikli SUV Çınar E; patron arabaları Martı, Baykuş, Akrep Kral ve Paslı Kaplan kendi gövdelerine kavuştu
- **3.1: araba sınıfları** (drift, hız, arazi, ağır), galeride iki arabayı karşılaştırma, ustalık seviyesi ve usta altını boyası, sınıf yarışları
- **3.1: ilk açılışta 1 dakikalık alıştırma**, yeni ekranlarda kısa ipuçları, serbest gezintide sıradaki hedef ve yön oku
- **3.1: zorluk** (kolay, normal, zor) ve **sürüş yardımı**
- **3.1: sürüş hissi:** sertliğe göre çarpma sarsıntısı, kopan tampon, nitroda hız çizgileri, kıl payında ağır çekim, rakibin arkasında hava koridoru
- **3.1: arkadaşla kapış:** hayalet kodu, drift meydan okuması kodu, günün yarışı, aynı telefonda sırayla kapışma, sonucu resim olarak paylaşma
- **3.1: telefon ayarları:** 30 kare pil modu, kare hızı göstergesi, az uzak detay, düğme boyutu, sol el yerleşimi, ilk yarışta otomatik grafik ayarı
- İnternet olmadan oynanır: bir kez açıldıktan sonra cihazda kalır
- Türkçe ve İngilizce, ilerleme tarayıcıda saklanır, dosyaya yedeklenebilir

## Kontroller

| Tuş | İş |
|---|---|
| W / ↑ | Gaz |
| S / ↓ | Fren |
| A D / ← → | Direksiyon |
| Boşluk | Drift (drag yarışında vites) |
| Shift | Nitro |
| C | Kamera |
| R | Arkaya bak |
| H | Korna |
| E | Etkileşim |
| M | Harita |
| T | Yola dön |
| Z / X | Vites düşür / yükselt (manuel) |
| P / Esc | Duraklat |

## Geliştirme

Oyun tek dosyadır: `index.html`. Kaynak kod `src/` içindedir.

```
npm install
npm run build
```

3D için [three.js](https://threejs.org) (MIT) kullanılır. Modeller, dokular, sesler ve müzik kodla üretilir.

Telif hakları Qulvaris Studios'a aittir.
