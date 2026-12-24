# Fast Lane Kings

Tarayıcıda çalışan 3D araba yarışı. PC'de klavye veya oyun kolu, telefonda dokunmatik tuşlarla oynanır. Kurulum gerekmez.

![Şehir](docs/ekran.jpg)
![Köprü](docs/kopru.jpg)
![Kariyer yarışı](docs/kariyer.jpg)
![Harita](docs/harita.jpg)

## İçindekiler

- **Serbest gezinti:** açık harita, GPS, benzinlik, tamirci, yarış noktaları, radarlar, 15 gizli taç
- **Araba galerisi:** salonda gez, incele, 90 saniye test sürüşü yap, satın al
- **Tam oyun kolu desteği:** menüler dahil, titreşim ve tuş ayarı
- **Kariyer:** 500 dolar ve paslı bir Hurda 84 ile başla; açık haritada 5 bölüm, 30 sokak yarışı ve 5 patron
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
- **15 markasız araba:** her birinin kendi motor sesi ve kokpiti var
- **Modifiye:** renk, jant, rüzgârlık, cam filmi, alt neon, plaka yazısı, güçlendirme
- **İkinci el pazarı:** arabanı sat, her gün değişen fırsatları yakala
- **4 kamera:** takip, uzak, kokpit (FPS), kaput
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
| P / Esc | Duraklat |

## Geliştirme

Oyun tek dosyadır: `index.html`. Kaynak kod `src/` içindedir.

```
npm install
npm run build
```

3D için [three.js](https://threejs.org) (MIT) kullanılır. Modeller, dokular, sesler ve müzik kodla üretilir.

Telif hakları Qulvaris Studios'a aittir.
