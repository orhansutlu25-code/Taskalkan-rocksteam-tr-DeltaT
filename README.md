# TaşKalkan (RockSteam-TR)

Türkiye 81 il ölçeğinde atık bazalt/sabuntaşı termal pil kurulum potansiyelini, saatlik üretim-talep dengesi, karbon etkisi ve ekonomik tasarruf verilerini inceleyen React/Vite harita platformu.

## Özellikler

- Türkiye il sınırı haritası ve kurulum uygunluk katmanları
- En uygun 5 ilin görünümü
- İl bazlı saatlik üretim, talep ve termal pil simülasyonu
- Tarım kurutma, seracılık, endüstriyel ısı ve atık işleme kullanım modları
- Bazalt/sabuntaşı ve silis kumu karşılaştırması
- Taş pili ile lityum-iyon pil karşılaştırması
- Ulusal tasarruf, atık taş, doğalgaz ikamesi ve CO2 etkisi gösterimleri

## Gereksinimler

- Node.js 20 veya üzeri
- npm
- Modern masaüstü tarayıcı

## Kurulum

```powershell
cd C:\Users\orhan\Downloads\taskalkan-rocksteam-tr
npm install
```

## Geliştirme sunucusunu çalıştırma

```powershell
npm run dev
```

Uygulama varsayılan olarak:

```text
http://127.0.0.1:5174/
```

Port başka bir uygulama tarafından kullanılmıyorsa Vite uygulamayı bu adreste açar.

## Üretim derlemesi

```powershell
npm run build
npm run preview
```

Derleme çıktısı `dist/` klasörüne yazılır.

## Proje yapısı

```text
index.html
package.json
vite.config.js
public/
  data/
    tr-cities.json
    province-centroids.json
    live_snapshot.json
scripts/
  build_standalone_zip.py
  fetch_open_data.py
  verify_engine.mjs
src/
  App.jsx
  main.jsx
  index.css
  components/
  data/
  engine/
```

## Temel teknolojiler

- React 19
- Vite 6
- Leaflet
- Chart.js
- Lucide React
