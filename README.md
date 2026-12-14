# TaşKalkan (RockSteam-TR)

Türkiye'de atık bazalt ve sabuntaşını termal enerji depolamada değerlendiren harita ve karar destek uygulaması.

## Hızlı bağlantılar

- [Uygulamayı tarayıcıda aç (HTML)](standalone/Ta%C5%9FKalkan-Harita.html)
- [Kurulumsuz sürümü indir (ZIP)](standalone/taskalkan-rocksteam-tr-hazir.zip)
- [Tam kaynak kodunu indir (ZIP)](downloads/taskalkan-rocksteam-tr-source.zip)
- [Prompt Book (PDF)](docs/Promt%20Book.pdf)
- [YZ Kullanım Beyanı (PDF)](docs/YZ-Kullanim-Beyani.pdf)
- [Sunum: Problemimiz ne? (PDF)](docs/Problemimiz%20ne.pdf)

## Belgeler

- [Prompt Book](docs/Promt%20Book.pdf)
- [YZ Kullanım Beyanı](docs/YZ-Kullanim-Beyani.pdf)
- [Sunum: Problemimiz ne?](docs/Problemimiz%20ne.pdf)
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

## Kaynakça

- [Low-Carbon Power — Türkiye](https://lowcarbonpower.org/region/Turkey): Türkiye'nin elektrik üretim kaynaklarına ilişkin genel bakış.
- [EPTR2 (Tideseed)](https://github.com/Tideseed/eptr2): EPİAŞ Şeffaflık Platformu verileriyle çalışmak için açık kaynak araç.
- [EPİAŞ Şeffaflık Platformu](https://seffaflik.epias.com.tr/): Elektrik piyasası şeffaflık verileri.
- [Hugging Face — Türkiye enerji ve hava durumu veri kümesi](https://huggingface.co/datasets/KeremTT/turkey-energy-weather-seismic-20d): 20 il için iklim ve enerji verileri.
- [Türkiye yenilenebilir enerji verileri (erkanozhan)](https://github.com/erkanozhan/renewable_energy): 1960–2023 dönemi yenilenebilir enerji verileri.
- [TEİAŞ — Türkiye elektrik üretim ve iletim istatistikleri](https://www.teias.gov.tr/turkiye-elektrik-uretim-iletim-istatistikleri): Resmî üretim ve iletim istatistikleri.
- [Enerji ve Tabii Kaynaklar Bakanlığı — Elektrik](https://enerji.gov.tr/bilgi-merkezi-enerji-elektrik): Bakanlığın elektrik bilgi merkezi.
- [Blue Energy — Elektrik üretimi](https://blueenergy.com.tr/elektrik-uretimi): Elektrik üretimine ilişkin bilgilendirme.

## Teknolojiler

React, Vite, Leaflet, Chart.js ve Lucide React.
