# Fast Lane Kings

Tarayıcıda çalışan 3D araba yarışı. PC'de klavye veya oyun kolu, telefonda dokunmatik tuşlarla oynanır. Kurulum gerekmez.

![Fast Lane Kings](docs/ekran.jpg)

## İçindekiler

- **Serbest gezinti:** açık harita, GPS, benzinlik, tamirci, yarış noktaları, radarlar, 15 gizli taç
- **Araba galerisi:** salonda gez, incele, 90 saniye test sürüşü yap, satın al
- **Tam oyun kolu desteği:** menüler dahil, titreşim ve tuş ayarı
- **Kariyer:** 12 yarış, 7 rakip
- **Sonsuz yol:** trafik, gece-gündüz döngüsü, değişen hava ve bölgeler
- **Polisten kaç:** her kaçışta zorlaşan kovalamaca
- **4 bölge:** sahil, şehir, dağ, çöl
- **12 markasız araba:** her birinin kendi motor sesi ve kokpiti var
- **Modifiye:** renk, jant, rüzgârlık, cam filmi, alt neon, plaka yazısı, güçlendirme
- **İkinci el pazarı:** arabanı sat, her gün değişen fırsatları yakala
- **4 kamera:** takip, uzak, kokpit (FPS), kaput
- İnternet olmadan oynanır: bir kez açıldıktan sonra cihazda kalır
- Türkçe ve İngilizce, ilerleme tarayıcıda saklanır

## Kontroller

| Tuş | İş |
|---|---|
| W / ↑ | Gaz |
| S / ↓ | Fren |
| A D / ← → | Direksiyon |
| Boşluk | Drift |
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
