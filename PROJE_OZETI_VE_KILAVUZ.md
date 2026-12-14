# TaşKalkan (RockSteam-TR) — Proje Özeti, Amacı ve Kullanım Kılavuzu

## 1. Projenin Amacı Nedir?
**TaşKalkan (RockSteam-TR)**, Türkiye’deki atıl(üretim fazlalılı sebebiyle depolayamadığımız enerji) enerji veya ucuz yenilenebilir  elektriği (güneş ve rüzgar fazlasını) taş ocaklarından çıkan **atık bazalt veya sabuntaşı kırığında (500–600°C)** ısı olarak depolayan ve ihtiyaç anında **%100 doğrudan sıcak hava (100–300°C)** olarak ısıtmada (tarımsal kurutma, sera ısıtma, tesis/bina ısıtma) kullanan COP31 uyumlu bir karar destek ve harita platformudur.

**Temel Mühendislik Kuralı (Tek Yöntem):**
> **Depoya Soğuk Hava Girer → 500–600°C Atık Bazalt/Sabuntaşı Kırığından Geçerek Isınır → 100–300°C Sıcak Hava Doğrudan Isıtmada Kullanılır.**
> *(Elektrik üreten buhar türbini veya ORC çevrimi kullanılmaz; doğrudan ısı geri kazanım verimi **%90–99**, günlük bekleme kaybı **~%5** seviyesindedir.)*

---

## 2. Platformdaki 4 Ana Sekme ve Gösterilen Veriler

### 1) Harita & Kurulum Önerisi
- **81 İl Türkiye GeoJSON Haritası:** İllerin **Taş Pili Kurulum Skoru (0–100)** ve **Saatlik Enerji Dengesi (Üretim vs. Gereken Üretim MW)** harita üzerinde renk katmanı olarak gösterilir.
- **“Nerede Kurmak Mantıklı?” Karar Katmanı:** SHURA kısıt verileri + tarım/sera ısı ihtiyacı + güneş/rüzgar potansiyeli birleştirilerek en yüksek skorlu ilk 5 il (**★1–★5**) haritada yıldız pinleriyle öne çıkarılır.
- **Kaynak & Tesis İşaretçileri:** Yenilenebilir üretim odakları (`⚡`), sanayi/kurutma OSB’leri (`🏭`) ve atık bazalt/sabuntaşı ocakları (`🪨`).
- **İl & Semt Karar Kartı + 00:00–23:00 Zaman Çubuğu:** Seçilen ilin saatlik üretim/talep farkı, gereken taş pili kapasitesi (`MWh_th`), atık taş miktarı (`ton` ve `m³`), önlenen CO₂, ikame doğalgaz ve ilçe/semt ölçekleme hesabı (`Semt İhtiyacı = (Hane Sayısı × Ortalama Hane Tüketimi) + (Sanayi/Ticaret/Tarım Payı)`).

### 2) Soğuk→Sıcak Hava Isıtma & Lityum Karşılaştırması
- **Tek Yöntem Akış Şeması:** Soğuk Hava → 500–600°C Atık Taş → 100–300°C Sıcak Hava döngüsü ve verim/kayıp özeti.
- **Taş Pili vs. Lityum-İyon Pil Karşılaştırması:**
  - **Taş Pili:** `~25 $/kWh-termal` (8–10 kat daha ucuz), `25–40 yıl` ömür, yerli/sıfır atık, yanıcı/patlayıcı değil; kurutmada **%50’ye kadar maliyet tasarrufu** ve fosil yakıta göre **%70’e kadar CO₂ azaltımı**.
  - **Lityum-İyon Pil:** `~115 $/kWh`, `~10 yıl` ömür, ithal kritik madenler ve termal kaçak/yangın riski.
- **Malzeme Karşılaştırması:** Atık Bazalt/Sabuntaşı (`2.800 kg/m³`, `420 kWh_th/m³`, `2–3 mm`) ile Silis Kumu (`1.650 kg/m³`, `340 kWh_th/m³`) kıyaslaması ve **Semt/İlçe Ölçekleme Hesaplayıcısı**.

### 3) Mevcut Tasarruf & Türkiye Veri Grafikleri
- **2025 Tam Yıl Referansı:** Üretim `366,9 TWh` | Tüketim `364,8 TWh`.
- **2026 Ocak–Eylül Referansı:** Toplam üretim `260,4 TWh` (`%58,7` yenilenebilir = `152,8 TWh`), toplam tüketim `257,6 TWh`, en yüksek ani puant `60,2 GW` ve 8 kaynaklı üretim dağılımı (HES `81,9`, Kömür `76,6`, Rüzgar `34,5`, Doğal Gaz `30,0`, Güneş `22,2`, Jeotermal `8,1`, Biyokütle `6,1`, Atık Isı & Diğer `1,1 TWh`).
- **EPİAŞ YAT & PTF Saatlik Grafiği:** Gündüz güneş ve gece rüzgar fazlası saatlerinde ucuz PTF ile şarj penceresini gösterir.

### 4) Şehir Bazlı Yapay Zeka Tahmin & Senaryolar
- **81 İl + Türkiye Geneli Seçici:** Her il için kendi güneş/rüzgar/hidro/termik kurulu gücü ve talep profiline göre **1, 2, 3, 6 ve 12 aylık** iteratif tahmin üretir (`NumPy Ridge + Mevsimsel Fourier Regresyon` / `scikit-learn`).
- **4 “Ne Olursa?” Senaryosu:**
  1. *Mevcut Trend (Böyle Giderse)*
  2. *Kuraklık / HES Düşüşü* (`-%20` hidro üretim)
  3. *Yüksek Güneş & Rüzgar Artışı* (`+%15` yenilenebilir üretim)
  4. *Talep Şoku / Aşırı Sıcak-Soğuk* (`+%10` tüketim)
- Seçilen şehir, ufuk ve senaryo için net enerji dengesi (`GWh`/`TWh`), Soğuk→Sıcak Hava ısıl çıktısı (`GWh_th`), gereken taş pili hacmi (`m³`) ve atık taş kütlesi (`ton`), Lityuma göre maliyet avantajı (`Milyon $`), tarımsal kurutma tasarrufu ve önlenen CO₂ (`kt`) ile **Şehir Bazlı Etki Sıralaması** tablosu sunulur.

---

## 3. Açık Kaynaklı Veri Setleri ve Kaynakça
- **TEİAŞ & Enerji Bakanlığı İstatistikleri:** 2025 ve 2026 Oca–Eyl resmi üretim/tüketim/puant verileri.
- **EPİAŞ Şeffaflık Platformu & `eptr2` (Apache-2.0):** Saatlik Yük Atma Talimatları (YAT), üretim, tüketim ve PTF fiyat eğrileri.
- **SHURA Haziran 2026 LMP Raporu:** 2035 yılı simülasyon sonucu (ulusal tek fiyatta `~6,2 TWh`, bölgesel fiyatlamada `0,9 TWh`, düğüm bazlı LMP fiyatlamada `0,2 TWh` plansız kesinti).
- **SHURA Gündem Sayı 3: Batarya Enerji Depolama Sistemleri (Mart 2025):** EPİAŞ verisiyle **1 Ocak 2022 – 20 Nisan 2024** dönemini kapsayan il bazlı kısıt yönetimi maliyeti (milyon TL) tek grafiği.
- **Hugging Face 20 İl İklim & Enerji (CC-BY-4.0):** `KeremTT/turkey-energy-weather-seismic-20d`.
- **GitHub Türkiye Yenilenebilir Enerji 1960–2023 (MIT):** `erkanozhan/renewable_energy`.
- **Low-Carbon Power Türkiye** & **Kaggle Tarihsel Türkiye PTF Fiyatları** & **İBB Açık Veri (ÇŞB Ulaşav)**.

---

## 4. Terminalden Çalıştırma
Geliştirme için bilgisayarınızda Node.js kurulu olmalıdır. İlk kurulumdan sonra:

```powershell
cd taskalkan-rocksteam-tr
npm install
npm run dev
```

Başka bilgisayarlarda Node.js veya Vite kurmadan kullanmak için proje klasöründe `npm run build:standalone` komutunu çalıştırın. `dist-standalone` klasöründe oluşan ZIP dosyasını paylaşın. ZIP'i açan kişi `TaşKalkan-Harita.html` dosyasına çift tıklayarak uygulamayı çalıştırabilir. Vite geliştirme sunucusu varsayılan `5173` portu doluysa kullanılabilir bir sonraki porta otomatik geçer.
