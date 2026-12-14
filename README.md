# TaşKalkan (RockSteam-TR)

Türkiye'de atık bazalt ve sabuntaşını termal enerji depolamada değerlendiren harita ve karar destek uygulaması.

## Hızlı bağlantılar

- [Uygulamayı tarayıcıda aç (HTML)](standalone/Ta%C5%9FKalkan-Harita.html)
- [Kurulumsuz sürümü indir (ZIP)](standalone/taskalkan-rocksteam-tr-hazir.zip)
- [Tam kaynak kodunu indir (ZIP)](downloads/taskalkan-rocksteam-tr-source.zip)
- [Prompt Book (PDF)](docs/Promt%20Book.pdf)

## Belgeler

- [Prompt Book](docs/Promt%20Book.pdf)
- [Proje özeti ve kullanım kılavuzu](PROJE_OZETI_VE_KILAVUZ.md)

## Proje hakkında

TaşKalkan; Türkiye'nin 81 ili için enerji dengesi, termal batarya kurulum uygunluğu ve olası karbon/maliyet etkilerini görselleştirir. Harita, simülasyon, mühendislik karşılaştırmaları ve şehir bazlı tahmin araçları içerir.

## Öne çıkan özellikler

- 81 il için harita ve kurulum uygunluk katmanları
- Saatlik üretim-talep dengesi ve termal batarya simülasyonu
- Bazalt/sabuntaşı ile silis kumu karşılaştırması
- Taş pili ile lityum-iyon pil karşılaştırması
- Ulusal enerji, maliyet ve karbon etkisi grafikleri
- Şehir bazlı tahmin ve senaryo analizi

## Kurulumsuz kullanım

Bağımsız sürümü indirmek için [ZIP paketini](standalone/taskalkan-rocksteam-tr-hazir.zip) çıkarın ve içindeki `TaşKalkan-Harita.html` dosyasını güncel bir tarayıcıda açın. Bu kullanım için Node.js, Vite veya yerel sunucu gerekmez.

## Geliştirme

Gereksinimler: Node.js 20+ ve npm.

```powershell
npm install
npm run dev
```

Vite varsayılan olarak `5173` portunu kullanır; port doluysa kullanılabilir başka bir porta geçer.

## Derleme

Web dağıtım derlemesi:

```powershell
npm run build
```

Tek dosyalık HTML ve ZIP sürümünü üretmek için:

```powershell
npm run build:standalone
```

Üretim dosyaları sırasıyla `dist/` ve `dist-standalone/` klasörlerine yazılır.

## Teknolojiler

React, Vite, Leaflet, Chart.js ve Lucide React.
