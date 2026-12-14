# TaşKalkan (RockSteam-TR)

Türkiye'deki atık bazalt ve sabuntaşını termal enerji depolamada değerlendirmek için hazırlanmış, React tabanlı bir harita ve karar destek uygulaması.

## Kullanım

### Geliştirme

Node.js 20+ kurulu bilgisayarda proje klasöründe:

```powershell
npm install
npm run dev
```

Vite geliştirme sunucusu varsayılan `5173` portunu kullanır. Port doluysa otomatik olarak boş bir porta geçer.

### Kurulumsuz tarayıcı sürümü

Bu depodaki [`standalone/TaşKalkan-Harita.html`](standalone/Ta%C5%9FKalkan-Harita.html) dosyası modern bir tarayıcıda doğrudan açılabilir. İndirip çevrimdışı kullanmak için [`standalone/taskalkan-rocksteam-tr-hazir.zip`](standalone/taskalkan-rocksteam-tr-hazir.zip) dosyasını indirin, ZIP'i çıkartın ve içindeki HTML dosyasına çift tıklayın. Bu sürümü kullanmak için Node.js veya Vite kurulumu gerekmez.

### Tam kaynak kodu

Projenin kaynak kodunu, verilerini ve yapılandırma dosyalarını içeren [tam kaynak ZIP'ini](downloads/taskalkan-rocksteam-tr-source.zip) indirebilirsiniz. ZIP'i çıkarttıktan sonra geliştirme sunucusunu çalıştırmak için Node.js 20+ kurun ve `npm install` ardından `npm run dev` komutlarını çalıştırın.

Güncel bağımsız sürümü yeniden üretmek için geliştirici bilgisayarında:

```powershell
npm run build:standalone
```

Komut çıktıları `dist-standalone/` klasörüne yazar; hazır HTML ve ZIP'i GitHub'a eklemek isterseniz `standalone/` klasöründeki dosyaları güncelleyin.

### Üretim derlemesi

```powershell
npm run build
```

Derleme çıktısı `dist/` klasörüne yazılır.

## Özellikler

- Türkiye'nin 81 ili için harita ve kurulum uygunluk görünümü
- İl bazlı saatlik enerji dengesi ve termal batarya simülasyonu
- Atık bazalt/sabuntaşı ve silis kumu karşılaştırması
- Taş pili ve lityum-iyon pil karşılaştırması
- Ulusal enerji, maliyet ve karbon etkisi grafikleri
- Şehir bazında tahmin ve senaryo analizi

## Teknolojiler

React, Vite, Leaflet, Chart.js ve Lucide React.
