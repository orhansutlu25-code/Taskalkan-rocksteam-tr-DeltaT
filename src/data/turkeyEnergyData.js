// TaşKalkan (RockSteam-TR) — Türkiye Enerji, Atık Taş Termal Batarya & Şebeke Dengeleme Veri Katmanı
// Referans Kaynaklar: EPİAŞ Şeffaflık Platformu, TEİAŞ, ETKB, HuggingFace (KeremTT/turkey-energy-weather-seismic-20d), Kaggle PTF, İBB Açık Veri

export const NATIONAL_REFERENCE = {
  year2025: {
    label: '2025 Tam Yıl (Kesinleşmiş)',
    generationTWh: 366.9,
    consumptionTWh: 364.8,
    netBalanceTWh: 2.1,
  },
  janSep2026: {
    label: '2026 Ocak–Eylül',
    generationTWh: 260.4,
    renewableTWh: 152.8,
    renewableSharePct: 58.7,
    consumptionTWh: 257.6,
    peakDemandGW: 60.2,
    sources: [
      { id: 'hydro', name: 'Hidroelektrik', twh: 81.9, sharePct: 31.4, renewable: true, color: '#0ea5e9' },
      { id: 'coal', name: 'Kömür', twh: 76.6, sharePct: 29.4, renewable: false, color: '#64748b' },
      { id: 'wind', name: 'Rüzgar', twh: 34.5, sharePct: 13.2, renewable: true, color: '#22d3ee' },
      { id: 'gas', name: 'Doğal Gaz', twh: 30.0, sharePct: 11.5, renewable: false, color: '#f97316' },
      { id: 'solar', name: 'Güneş', twh: 22.2, sharePct: 8.5, renewable: true, color: '#facc15' },
      { id: 'geo', name: 'Jeotermal', twh: 8.1, sharePct: 3.1, renewable: true, color: '#ec4899' },
      { id: 'bio', name: 'Biyokütle', twh: 6.1, sharePct: 2.3, renewable: true, color: '#10b981' },
      { id: 'waste', name: 'Atık Isı & Diğer', twh: 1.1, sharePct: 0.4, renewable: false, color: '#a855f7' },
    ],
  },
};

export const OPEN_DATA_SOURCES = [
  {
    id: 'epias',
    name: 'EPİAŞ Şeffaflık Platformu',
    scope: 'Saatlik Üretim, Tüketim ve PTF Fiyat Eğrileri',
    url: 'https://seffaflik.epias.com.tr/',
    status: 'Kalibre Edildi',
  },
  {
    id: 'hf20d',
    name: 'Hugging Face (KeremTT/turkey-energy-weather-seismic-20d)',
    scope: 'Türkiye 20 İl Enerji + Güneş Işınımı / Rüzgar Zaman Serisi',
    url: 'https://huggingface.co/datasets/KeremTT/turkey-energy-weather-seismic-20d',
    status: 'Şema Entegre',
  },
  {
    id: 'kaggle',
    name: 'Kaggle Tarihsel Türkiye PTF Fiyatları',
    scope: '2016–2019 Saatlik PTF Arbitraj & Pik Fiyat Dağılımı',
    url: 'https://www.kaggle.com/abdulmeral/electric-prices-of-turkey-0101201631122019/activity',
    status: 'Tarife Modeli',
  },
  {
    id: 'teias',
    name: 'TEİAŞ & Enerji Bakanlığı İstatistikleri',
    scope: '2025 (366,9 TWh) ve 2026 Oca–Eyl (260,4 TWh / 60,2 GW Puant)',
    url: 'https://www.teias.gov.tr/turkiye-elektrik-uretim-iletim-istatistikleri',
    status: 'Referans Baz',
  },
  {
    id: 'ibb',
    name: 'İBB Açık Veri (ÇŞB Ulaşav)',
    scope: 'İstanbul Bölgesel & İlçe Ölçekleme Enerji Tüketimi',
    url: 'https://ulasav.csb.gov.tr/dataset/?_license_id_limit=0&organization=istanbul-buyuksehir-belediyesi&res_format=XLSX&tags=enerji&groups=enerji',
    status: 'İlçe Formülü',
  },
  {
    id: 'shura_2025',
    name: 'SHURA Gündem Sayı 3: Batarya Enerji Depolama Sistemleri (Mart 2025)',
    scope: 'EPİAŞ verisiyle 1 Ocak 2022 – 20 Nisan 2024 dönemini kapsayan il bazlı kısıt yönetimi maliyeti (milyon TL) tek grafiği',
    url: 'https://shura.org.tr/wp-content/uploads/2025/03/SHURA-GUNDEM-Sayi-3-Mart-2025.pdf',
    status: '2022–2024 İl Kısıt',
  },
  {
    id: 'shura_2026',
    name: 'SHURA Haziran 2026 LMP Raporu',
    scope: '2035 yılı simülasyon sonucu: Plansız kesinti ulusal tek fiyatta ~6,2 TWh | bölgesel fiyatlamada 0,9 TWh | düğüm bazlı (LMP) fiyatlamada 0,2 TWh',
    url: 'https://shura.org.tr/wp-content/uploads/2026/06/SHURA-2026-06-Rapor-LMP_TR-1.pdf',
    status: '2035 Simülasyonu',
  },
  {
    id: 'eptr2',
    name: 'EPİAŞ eptr2 (Apache-2.0) & LowCarbonPower',
    scope: 'Saatlik Yük Atma Talimatları (YAT) + Türkiye Aylık/Yıllık Üretim Verisi',
    url: 'https://lowcarbonpower.org/region/Turkey',
    status: 'YAT Bağlayıcı',
  },
  {
    id: 'erkanozhan',
    name: 'GitHub Türkiye Yenilenebilir Enerji (1960–2023 • MIT)',
    scope: 'erkanozhan/renewable_energy uzun dönem tarihsel yenilenebilir trend serisi',
    url: 'https://github.com/erkanozhan/renewable_energy',
    status: 'AI Eğitim Bazı',
  },
];

// Lityum-İyon Pil vs Taş Pili Karşılaştırma Verisi
export const LITHIUM_COMPARISON = [
  {
    feature: 'Isıtma Yöntemi',
    stone: 'Soğuk Hava → 500–600°C Taş → 100–300°C Sıcak Hava (%100 Doğrudan Isı)',
    lithium: 'Elektrik Depolama (Isıtma işinde verimsiz ve pahalı)',
  },
  {
    feature: 'Yatırım Maliyeti',
    stone: '~25 $/kWh-termal (8–10 kat daha ucuz)',
    lithium: '~115 $/kWh',
  },
  {
    feature: 'Ömür & Güvenlik',
    stone: '25–40 yıl ömür, yanıcı/patlayıcı değil',
    lithium: '~10 yıl ömür, termal kaçak/yangın riski',
  },
  {
    feature: 'Malzeme & Çevre',
    stone: 'Atık bazalt/sabuntaşı (420 kWh_th/m³) veya silis kumu (340 kWh_th/m³) — Yerli & Sıfır Atık',
    lithium: 'İthal lityum, kobalt gibi kritik madenler',
  },
  {
    feature: 'Verim & Tasarruf',
    stone: '%90–99 ısı geri kazanımı (~%5 günlük kayıp) • Kurutmada %50’ye kadar tasarruf, %70’e kadar CO₂ düşüşü',
    lithium: 'Kırsal tarım kurutma ve sera ısıtmada ekonomik değil',
  },
];

// Depolama Malzemesi Mühendislik Karşılaştırması
export const STORAGE_MATERIALS = {
  basalt: {
    id: 'basalt',
    name: 'Kırık Taş (Bazalt / Sabuntaşı Atığı)',
    badge: 'Önerilen • COP31 Sıfır Atık',
    densityKgM3: 2800,
    specificHeatJKgK: 940, // 900–980 J/kg·K orta değeri
    specificHeatRange: '900–980 J/kg·K',
    volumetricCapKWhM3: 420, // kWh_th / m³
    grainSizeMm: '2–3 mm',
    operatingTempC: '500–600 °C',
    dailyHeatLossPct: 5.0,
    lifespanYears: '25–40 yıl',
    thermalConductivity: '1,8–2,6 W/m·K (kompakt yatak + hava ısı transferi)',
    capexPerKWhThUSD: 14,
    co2EmbodiedKgPerTon: 6,
  },
  silica: {
    id: 'silica',
    name: 'Silis Kumu (Referans Karşılaştırma)',
    badge: 'Alternatif Ortam',
    densityKgM3: 1650, // 1.500–1.800 kg/m³
    specificHeatJKgK: 830,
    specificHeatRange: '780–860 J/kg·K',
    volumetricCapKWhM3: 340,
    grainSizeMm: '0,4–1,2 mm',
    operatingTempC: '450–550 °C',
    dailyHeatLossPct: 6.5,
    lifespanYears: '20–30 yıl',
    thermalConductivity: '0,2–0,7 W/m·K (düşük ısı iletimi)',
    capexPerKWhThUSD: 21,
    co2EmbodiedKgPerTon: 18,
  },
};

// Kullanım Modları — Tek Yöntem: Soğuk Hava -> 500-600°C Taş -> 100-300°C Sıcak Hava (Elektrik/Türbin/Buhar Çevrimi Yok)
export const OPERATION_MODES = {
  agro_drying: {
    id: 'agro_drying',
    label: 'Tarım / Sera / Kurutma (100–300°C Sıcak Hava)',
    shortLabel: 'Tarım & Sera Isısı',
    conversionType: 'Soğuk Hava → 550°C Taş → 100–300°C Sıcak Hava (%90–99 Verim)',
    efficiencyPct: 95,
    efficiencyRange: '%90–99',
    costSavingsPct: 50, // %50'ye kadar maliyet tasarrufu
    co2ReductionPct: 70, // Fosil yakıta göre %70'e kadar CO2 azaltımı
    gasDisplacedM3PerMWhTh: 108,
    co2AvoidedKgPerMWhTh: 265,
    description:
      'Depoya giren soğuk hava, 500–600°C atık bazalt/sabuntaşı kırığından geçerek ısınır ve 100–300°C temiz sıcak hava olarak tarımsal kurutma ve sera ısıtmada kullanılır (%50’ye kadar tasarruf, %70’e kadar CO₂ azaltımı).',
  },
  facility_heating: {
    id: 'facility_heating',
    label: 'Tesis & Bina Doğrudan Isıtma (90–220°C Sıcak Hava)',
    shortLabel: 'Tesis & Bina Isıtma',
    conversionType: 'Soğuk Hava → 550°C Taş → 90–220°C Sıcak Hava (%90–99 Verim)',
    efficiencyPct: 96,
    efficiencyRange: '%90–99',
    costSavingsPct: 48,
    co2ReductionPct: 70,
    gasDisplacedM3PerMWhTh: 112,
    co2AvoidedKgPerMWhTh: 275,
    description:
      'Gündüz ucuz/atıl güneş ve rüzgar elektriğiyle ısınan taş kütlesinden geçirilen soğuk hava, tesis ve bina ısıtmasında doğrudan sıcak hava olarak kullanılır; doğalgaz ve kömür tüketimini %70’e kadar azaltır.',
  },
};

// Saatlik Türkiye Ortalama PTF Tarifesi (TL/MWh), EPİAŞ YAT (MWh) & Yenilenebilir / Talep Eğri Katsayıları (00:00–23:00)
export const HOURLY_PROFILE_TR = [
  { hour: 0, ptfTL: 1680, yatMWh: 410, solarFactor: 0.0, windFactor: 0.62, demandFactor: 0.72, tag: 'Gece Baz / Ucuz Tarife' },
  { hour: 1, ptfTL: 1520, yatMWh: 580, solarFactor: 0.0, windFactor: 0.65, demandFactor: 0.68, tag: 'Gece Dip / Şarj Uygun' },
  { hour: 2, ptfTL: 1410, yatMWh: 760, solarFactor: 0.0, windFactor: 0.68, demandFactor: 0.65, tag: 'En Ucuz Gece Saati' },
  { hour: 3, ptfTL: 1360, yatMWh: 890, solarFactor: 0.0, windFactor: 0.70, demandFactor: 0.63, tag: 'Rüzgar Fazlası Şarjı' },
  { hour: 4, ptfTL: 1390, yatMWh: 820, solarFactor: 0.0, windFactor: 0.67, demandFactor: 0.64, tag: 'Rüzgar Fazlası Şarjı' },
  { hour: 5, ptfTL: 1490, yatMWh: 540, solarFactor: 0.02, windFactor: 0.63, demandFactor: 0.67, tag: 'Sabah Öncesi' },
  { hour: 6, ptfTL: 1760, yatMWh: 210, solarFactor: 0.12, windFactor: 0.56, demandFactor: 0.74, tag: 'Gündoğumu' },
  { hour: 7, ptfTL: 2180, yatMWh: 90, solarFactor: 0.30, windFactor: 0.49, demandFactor: 0.83, tag: 'Sabah Yük Başlangıcı' },
  { hour: 8, ptfTL: 2540, yatMWh: 120, solarFactor: 0.52, windFactor: 0.44, demandFactor: 0.91, tag: 'Sabah Yük Artışı' },
  { hour: 9, ptfTL: 2310, yatMWh: 340, solarFactor: 0.72, windFactor: 0.42, demandFactor: 0.95, tag: 'Güneş Rampası' },
  { hour: 10, ptfTL: 1790, yatMWh: 780, solarFactor: 0.87, windFactor: 0.43, demandFactor: 0.96, tag: 'Güneş Fazlası Şarjı' },
  { hour: 11, ptfTL: 1380, yatMWh: 1290, solarFactor: 0.96, windFactor: 0.45, demandFactor: 0.97, tag: 'Güneş Öğle Şarjı (Ucuz)' },
  { hour: 12, ptfTL: 1150, yatMWh: 1680, solarFactor: 1.00, windFactor: 0.48, demandFactor: 0.94, tag: 'Pik Güneş / En Ucuz Gündüz' },
  { hour: 13, ptfTL: 1120, yatMWh: 1740, solarFactor: 0.98, windFactor: 0.51, demandFactor: 0.95, tag: 'Atıl Güneş Yakalama' },
  { hour: 14, ptfTL: 1260, yatMWh: 1420, solarFactor: 0.91, windFactor: 0.55, demandFactor: 0.97, tag: 'Güneş Fazlası Şarjı' },
  { hour: 15, ptfTL: 1640, yatMWh: 860, solarFactor: 0.77, windFactor: 0.58, demandFactor: 0.98, tag: 'Öğleden Sonra' },
  { hour: 16, ptfTL: 2290, yatMWh: 320, solarFactor: 0.54, windFactor: 0.61, demandFactor: 0.99, tag: 'Akşam Rampası Başlangıcı' },
  { hour: 17, ptfTL: 2980, yatMWh: 80, solarFactor: 0.25, windFactor: 0.64, demandFactor: 1.03, tag: 'Pik Geçişi • Sıcak Hava Deşarjı' },
  { hour: 18, ptfTL: 3490, yatMWh: 40, solarFactor: 0.05, windFactor: 0.66, demandFactor: 1.08, tag: 'Akşam Puantı • Taş Pil Devrede' },
  { hour: 19, ptfTL: 3820, yatMWh: 20, solarFactor: 0.0, windFactor: 0.68, demandFactor: 1.12, tag: 'Zirve Puant (60,2 GW Modu)' },
  { hour: 20, ptfTL: 3740, yatMWh: 30, solarFactor: 0.0, windFactor: 0.67, demandFactor: 1.10, tag: 'Yüksek PTF • Tam Isı Deşarjı' },
  { hour: 21, ptfTL: 3420, yatMWh: 60, solarFactor: 0.0, windFactor: 0.64, demandFactor: 1.04, tag: 'Akşam Isı Deşarjı' },
  { hour: 22, ptfTL: 2790, yatMWh: 140, solarFactor: 0.0, windFactor: 0.62, demandFactor: 0.93, tag: 'Puant Sonu' },
  { hour: 23, ptfTL: 2140, yatMWh: 280, solarFactor: 0.0, windFactor: 0.61, demandFactor: 0.81, tag: 'Gece Dengelenme' },
];

// 81 İl — Türkiye Gerçekçi Enerji Üretim, Tüketim, Taş Ocağı ve Termal Yük Profilleri
const RAW_PROVINCES = [
  // [plate, name, region, solarMW, windMW, hydroMW, geoBioMW, thermalMW, baseDemandMW, householdsK, avgHHC_kWh, indPct, comPct, infraPct, rockType, quarryKt, focusSector, processTempC]
  [1, 'Adana', 'Akdeniz', 920, 410, 1450, 95, 1650, 2150, 740, 3150, 52, 26, 22, 'Bazalt & Kireçtaşı', 420, 'Kimya, Tekstil & OSB Buhar', 180],
  [2, 'Adıyaman', 'Güneydoğu Anadolu', 540, 85, 620, 15, 0, 390, 175, 2550, 28, 22, 50, 'Bazalt Kırığı', 180, 'Tekstil & Yapı Malzemeleri', 145],
  [3, 'Afyon', 'Ege', 690, 380, 40, 140, 180, 620, 240, 2600, 44, 24, 32, 'Bazalt & Andezit', 510, 'Mermer/Seramik İşleme & Bölgesel Isı', 165],
  [4, 'Ağrı', 'Doğu Anadolu', 310, 40, 110, 10, 0, 240, 120, 2250, 18, 24, 58, 'Volkanik Bazalt', 340, 'Bölgesel Isıtma & Kamu Tesisleri', 130],
  [5, 'Amasya', 'Karadeniz', 340, 160, 180, 25, 90, 290, 118, 2400, 32, 25, 43, 'Bazalt & Mermer Atığı', 210, 'OSB Proses Isısı & İklimlendirme', 140],
  [6, 'Ankara', 'İç Anadolu', 1420, 320, 260, 110, 1450, 3850, 2050, 2950, 41, 45, 14, 'Andezit & Bazalt', 890, 'Savunma, Makine OSB & Bölgesel Isı', 185],
  [7, 'Antalya', 'Akdeniz', 1180, 190, 420, 45, 580, 1960, 960, 3650, 24, 48, 28, 'Bazalt & Traverten Atığı', 360, 'Ticari Tesis & Pik İklimlendirme Desteği', 135],
  [8, 'Artvin', 'Karadeniz', 45, 25, 1980, 10, 0, 190, 62, 2300, 28, 30, 42, 'Bazalt & Granit', 190, 'Hidroelektrik Dengeleme & Isı', 125],
  [9, 'Aydın', 'Ege', 610, 740, 180, 1120, 140, 880, 430, 2900, 34, 31, 35, 'Sabuntaşı & Şist Atığı', 280, 'Jeotermal Hibrit & OSB Buhar', 160],
  [10, 'Balıkesir', 'Marmara', 680, 1890, 60, 135, 620, 1180, 490, 2750, 46, 26, 28, 'Bazalt & Granit Kırığı', 470, 'Rüzgar Depolama & Sanayi Buharı', 175],
  [11, 'Bilecik', 'Marmara', 190, 140, 35, 20, 220, 340, 82, 2600, 62, 20, 18, 'Mermer & Sabuntaşı', 260, 'Seramik, Cam & OSB Proses Isısı', 210],
  [12, 'Bingöl', 'Doğu Anadolu', 260, 60, 780, 20, 0, 165, 76, 2200, 18, 26, 56, 'Bazalt', 175, 'Bölgesel Isıtma & Hidro Depolama', 120],
  [13, 'Bitlis', 'Doğu Anadolu', 240, 35, 190, 15, 0, 185, 90, 2250, 20, 25, 55, 'Volkanik Bazalt & Tüf', 310, 'Bölgesel Isıtma & Ticari Yapılar', 130],
  [14, 'Bolu', 'Karadeniz', 160, 120, 140, 45, 190, 390, 115, 2550, 48, 26, 26, 'Bazalt & Kireçtaşı', 165, 'Ağaç/Kağıt & Sanayi Buhar Hattı', 170],
  [15, 'Burdur', 'Akdeniz', 510, 110, 45, 25, 0, 260, 102, 2500, 36, 24, 40, 'Bazalt & Mermer Atığı', 295, 'OSB Proses Isısı & Güneş Şarjı', 150],
  [16, 'Bursa', 'Marmara', 540, 680, 95, 115, 2150, 2840, 1140, 3050, 64, 24, 12, 'Sabuntaşı & Bazalt', 540, 'Otomotiv, Tekstil Boyahane & Buhar', 195],
  [17, 'Çanakkale', 'Marmara', 380, 1460, 30, 55, 1950, 720, 220, 2700, 47, 25, 28, 'Bazalt & Andezit', 380, 'Çimento/Seramik & Rüzgar Carnot', 180],
  [18, 'Çankırı', 'İç Anadolu', 360, 90, 45, 15, 0, 210, 72, 2350, 40, 22, 38, 'Bazalt & Jips', 240, 'Lastik/Kimya OSB Proses Buharı', 165],
  [19, 'Çorum', 'Karadeniz', 580, 130, 240, 25, 140, 440, 190, 2450, 44, 24, 32, 'Bazalt', 230, 'Makine, Toprak Sanayi & Buhar', 175],
  [20, 'Denizli', 'Ege', 670, 360, 130, 680, 960, 1090, 395, 2850, 56, 23, 21, 'Bazalt & Traverten Atığı', 390, 'Tekstil Boyahane, Kablo & Jeotermal', 185],
  [21, 'Diyarbakır', 'Güneydoğu Anadolu', 890, 70, 920, 30, 0, 820, 470, 2650, 26, 29, 45, 'Karacadağ Bazaltı', 960, 'Tekstil OSB & Bölgesel Isı', 150],
  [22, 'Edirne', 'Marmara', 290, 320, 15, 35, 180, 410, 165, 2600, 35, 28, 37, 'Bazalt', 195, 'Sanayi Buharı & Bölgesel Isıtma', 145],
  [23, 'Elazığ', 'Doğu Anadolu', 560, 110, 1680, 20, 0, 470, 205, 2500, 38, 28, 34, 'Bazalt & Krom Atığı', 410, 'Maden/Metal Proses & Hidro Dengeleme', 170],
  [24, 'Erzincan', 'Doğu Anadolu', 410, 75, 520, 15, 0, 220, 86, 2350, 29, 27, 44, 'Serpantin & Sabuntaşı', 260, 'OSB Buhar & Kış Bölgesel Isıtma', 145],
  [25, 'Erzurum', 'Doğu Anadolu', 640, 95, 680, 20, 0, 510, 225, 2450, 24, 33, 43, 'Volkanik Bazalt', 530, 'Yüksek Rakım Bölgesel Isıtma', 140],
  [26, 'Eskişehir', 'İç Anadolu', 740, 290, 60, 35, 540, 920, 360, 2800, 56, 27, 17, 'Sabuntaşı & Serpantin', 620, 'Havacılık, Seramik & Buhar OSB', 195],
  [27, 'Gaziantep', 'Güneydoğu Anadolu', 1040, 240, 220, 45, 420, 1980, 640, 2900, 66, 21, 13, 'Bazalt Kırığı', 670, 'Başpınar Tekstil, Polimer & Buhar', 190],
  [28, 'Giresun', 'Karadeniz', 65, 55, 640, 15, 0, 295, 175, 2350, 24, 29, 47, 'Bazalt & Andezit', 215, 'Hidro Fazla Depolama & Isı', 130],
  [29, 'Gümüşhane', 'Karadeniz', 120, 45, 310, 10, 0, 135, 52, 2200, 27, 26, 47, 'Bazalt & Granit', 180, 'Maden İşleme & Bölgesel Isı', 135],
  [30, 'Hakkari', 'Doğu Anadolu', 180, 25, 260, 5, 0, 145, 68, 2200, 14, 28, 58, 'Bazalt & Serpantin', 190, 'Bölgesel Isıtma & Mikro Şebeke', 120],
  [31, 'Hatay', 'Akdeniz', 510, 680, 110, 30, 1890, 1420, 520, 2850, 54, 24, 22, 'Hassa Bazalt Sahası', 820, 'Demir-Çelik, Filtre & Liman Buhar', 220],
  [32, 'Isparta', 'Akdeniz', 540, 140, 120, 25, 110, 390, 165, 2550, 35, 28, 37, 'Bazalt & Tüf', 245, 'Kozmetik/Kimya Distilasyon Buharı', 155],
  [33, 'Mersin', 'Akdeniz', 860, 490, 410, 40, 680, 1640, 670, 3100, 46, 29, 25, 'Bazalt & Dolomit', 370, 'Liman Lojistik, Kimya & Cam Buhar', 180],
  [34, 'İstanbul', 'Marmara', 240, 510, 0, 145, 1420, 6450, 5450, 3250, 42, 54, 4, 'Bazalt & Kumtaşı (Kuzey)', 480, 'Metropol Pik Dengeleme & OSB Buhar', 185],
  [35, 'İzmir', 'Ege', 780, 2240, 45, 290, 2380, 3480, 1720, 3150, 53, 33, 14, 'Foça/Aliağa Bazalt Ocağı', 790, 'Aliağa Petrokimya, Demir & Rüzgar Pil', 215],
  [36, 'Kars', 'Doğu Anadolu', 340, 45, 190, 10, 0, 195, 84, 2250, 19, 26, 55, 'Volkanik Bazalt', 420, 'Kış Bölgesel Isıtma & Güneş', 135],
  [37, 'Kastamonu', 'Karadeniz', 220, 75, 240, 20, 60, 310, 145, 2350, 33, 27, 40, 'Bazalt & Mermer', 240, 'Orman Ürünleri & MDF Buhar', 170],
  [38, 'Kayseri', 'İç Anadolu', 1120, 460, 210, 65, 420, 1360, 495, 2750, 58, 25, 17, 'İncesu/Erciyes Bazaltı', 1180, 'Mobilya, Tekstil & Metal OSB Buhar', 185],
  [39, 'Kırklareli', 'Marmara', 280, 580, 10, 20, 740, 490, 145, 2650, 54, 22, 24, 'Bazalt & Granit', 260, 'Cam, Tekstil & Rüzgar Depolama', 180],
  [40, 'Kırşehir', 'İç Anadolu', 480, 220, 180, 25, 0, 210, 88, 2450, 32, 26, 42, 'Bazalt & Granit', 270, 'Lastik/Kauçuk Kürleme Buharı', 175],
  [41, 'Kocaeli', 'Marmara', 190, 210, 15, 45, 1890, 3120, 720, 3100, 74, 21, 5, 'Hereke/Dilovası Bazalt', 610, 'Otomotiv, Kimya & Ağır Sanayi Buhar', 225],
  [42, 'Konya', 'İç Anadolu', 2680, 340, 95, 95, 380, 1920, 760, 2750, 42, 23, 35, 'Bazalt & Volkanik Tüf', 740, 'Karapınar Güneş Şarjı & Makine OSB', 180],
  [43, 'Kütahya', 'Ege', 410, 180, 45, 35, 1120, 560, 215, 2500, 52, 24, 24, 'Sabuntaşı & Manyezit Atığı', 580, 'Porselen/Seramik & Kimya Buhar', 200],
  [44, 'Malatya', 'Doğu Anadolu', 780, 160, 490, 25, 0, 580, 260, 2550, 35, 26, 39, 'Bazalt & Andezit', 390, 'Tekstil OSB & Güneş Termal Depo', 165],
  [45, 'Manisa', 'Ege', 690, 890, 65, 380, 1480, 1460, 540, 2750, 55, 21, 24, 'Bazalt & Andezit', 490, 'Beyaz Eşya, Seramik & Rüzgar Pil', 185],
  [46, 'Kahramanmaraş', 'Akdeniz', 790, 310, 1120, 40, 1680, 1240, 370, 2700, 62, 19, 19, 'Bazalt', 430, 'Tekstil Boyahane, Kağıt & Metal Buhar', 190],
  [47, 'Mardin', 'Güneydoğu Anadolu', 640, 65, 140, 20, 240, 610, 225, 2550, 34, 24, 42, 'Bazalt & Kalker', 320, 'OSB Proses Isısı & Güneş Şarjı', 155],
  [48, 'Muğla', 'Ege', 460, 390, 110, 35, 1540, 960, 410, 3100, 28, 46, 26, 'Sabuntaşı & Serpantin', 330, 'Ticari İklimlendirme & Denizcilik', 140],
  [49, 'Muş', 'Doğu Anadolu', 310, 30, 380, 10, 0, 190, 95, 2250, 19, 24, 57, 'Volkanik Bazalt', 210, 'Bölgesel Isıtma & Güneş Depolama', 130],
  [50, 'Nevşehir', 'İç Anadolu', 540, 110, 40, 15, 0, 290, 115, 2450, 28, 34, 38, 'Bazalt & Pomza Atığı', 640, 'Bölgesel Isı & Pomza Sanayi', 145],
  [51, 'Niğde', 'İç Anadolu', 1060, 190, 25, 20, 0, 350, 125, 2450, 36, 22, 42, 'Bazalt & Andezit', 480, 'Bor YEKA Güneş Şarj & OSB Buhar', 165],
  [52, 'Ordu', 'Karadeniz', 60, 80, 680, 20, 0, 430, 270, 2400, 24, 30, 46, 'Bazalt', 230, 'Hidro Dengeleme & Bölgesel Isı', 135],
  [53, 'Rize', 'Karadeniz', 25, 20, 740, 15, 0, 280, 125, 2450, 26, 31, 43, 'Bazalt & Granit', 210, 'Sanayi Buharı & Hidro Depolama', 155],
  [54, 'Sakarya', 'Marmara', 220, 130, 95, 45, 1180, 1190, 385, 2800, 60, 24, 16, 'Bazalt & Kumtaşı', 340, 'Otomotiv, Metal & Proses Buhar', 195],
  [55, 'Samsun', 'Karadeniz', 290, 190, 640, 45, 920, 980, 485, 2650, 42, 30, 28, 'Bazalt', 290, 'Liman Sanayi, Metal & Buhar OSB', 175],
  [56, 'Siirt', 'Güneydoğu Anadolu', 260, 35, 620, 10, 0, 175, 82, 2300, 22, 26, 52, 'Bazalt', 185, 'Hidro Dengeleme & Bölgesel Isı', 130],
  [57, 'Sinop', 'Karadeniz', 95, 120, 80, 10, 0, 145, 85, 2300, 25, 28, 47, 'Bazalt', 150, 'Bölgesel Isıtma & Rüzgar Pil', 130],
  [58, 'Sivas', 'İç Anadolu', 960, 540, 320, 45, 480, 560, 220, 2450, 41, 26, 33, 'Bazalt & Serpantin', 590, 'Raylı Sistem, Demir-Çelik & Güneş', 180],
  [59, 'Tekirdağ', 'Marmara', 310, 780, 0, 45, 1620, 1480, 430, 2900, 68, 20, 12, 'Çorlu/Muratlı Bazaltı', 520, 'Çorlu/Çerkezköy Tekstil & İlaç Buhar', 195],
  [60, 'Tokat', 'Karadeniz', 340, 190, 460, 25, 0, 380, 205, 2400, 31, 25, 44, 'Bazalt & Mermer', 260, 'OSB Proses Isısı & Hidro Depolama', 145],
  [61, 'Trabzon', 'Karadeniz', 45, 45, 790, 25, 0, 540, 285, 2600, 28, 36, 36, 'Bazalt & Granit', 320, 'Liman/Ticari Isı & Hidro Fazlası', 140],
  [62, 'Tunceli', 'Doğu Anadolu', 140, 25, 690, 5, 0, 75, 34, 2150, 15, 28, 57, 'Bazalt & Mermer', 140, 'Hidro Fazla Depolama & Isı', 120],
  [63, 'Şanlıurfa', 'Güneydoğu Anadolu', 1640, 110, 2650, 40, 220, 1290, 520, 2750, 29, 23, 48, 'Bazalt Kırığı', 610, 'Güneş + HES Fazlası & OSB Buhar', 165],
  [64, 'Uşak', 'Ege', 390, 290, 20, 25, 160, 430, 140, 2550, 58, 22, 20, 'Sabuntaşı & Bazalt', 290, 'Tekstil Geri Dönüşüm & Seramik Buhar', 180],
  [65, 'Van', 'Doğu Anadolu', 890, 75, 180, 20, 0, 520, 275, 2400, 21, 31, 48, 'Volkanik Bazalt', 460, 'Güneş Şarj & Kış Bölgesel Isıtma', 140],
  [66, 'Yozgat', 'İç Anadolu', 640, 220, 70, 20, 0, 310, 148, 2350, 30, 24, 46, 'Bazalt & Granit', 310, 'Güneş/Rüzgar Depolama & Isı', 145],
  [67, 'Zonguldak', 'Karadeniz', 85, 60, 45, 20, 2680, 690, 220, 2600, 62, 24, 14, 'Bazalt & Taşkömürü Şisti', 380, 'Ereğli Çelik & Ağır Sanayi Buharı', 225],
  [68, 'Aksaray', 'İç Anadolu', 780, 240, 25, 25, 0, 460, 145, 2500, 45, 22, 33, 'Hasan Dağı Bazaltı', 520, 'Otomotiv/Sanayi OSB Proses Buhar', 175],
  [69, 'Bayburt', 'Karadeniz', 130, 35, 110, 5, 0, 72, 28, 2150, 20, 26, 54, 'Bazalt & Traverten', 160, 'Bölgesel Isıtma & Güneş', 125],
  [70, 'Karaman', 'İç Anadolu', 920, 280, 95, 20, 0, 390, 92, 2500, 48, 20, 32, 'Bazalt & Kireçtaşı', 330, 'Güneş Fazlası & OSB Proses Buharı', 175],
  [71, 'Kırıkkale', 'İç Anadolu', 380, 95, 180, 20, 340, 360, 105, 2550, 55, 25, 20, 'Bazalt', 230, 'Rafineri, Savunma & Proses Buhar', 205],
  [72, 'Batman', 'Güneydoğu Anadolu', 410, 35, 420, 15, 110, 420, 155, 2550, 33, 27, 40, 'Bazalt', 220, 'Rafineri & Tekstil OSB Buhar', 170],
  [73, 'Şırnak', 'Güneydoğu Anadolu', 290, 30, 340, 10, 480, 290, 120, 2400, 28, 28, 44, 'Bazalt & Şist', 250, 'Maden İşleme & Bölgesel Isıtma', 145],
  [74, 'Bartın', 'Karadeniz', 55, 40, 30, 10, 580, 195, 75, 2400, 44, 27, 29, 'Bazalt Sütunları & Kireçtaşı', 190, 'Cam/Tekstil OSB & Liman Isısı', 165],
  [75, 'Ardahan', 'Doğu Anadolu', 190, 35, 140, 5, 0, 82, 34, 2150, 15, 25, 60, 'Volkanik Bazalt', 280, 'Yüksek Rakım Kış Isıtma Ağı', 125],
  [76, 'Iğdır', 'Doğu Anadolu', 260, 30, 60, 5, 0, 145, 58, 2300, 20, 25, 55, 'Bazalt & Tüf', 210, 'Güneş Depolama & Bölgesel Isı', 130],
  [77, 'Yalova', 'Marmara', 65, 190, 0, 15, 280, 320, 115, 2750, 54, 30, 16, 'Bazalt', 130, 'Kimya, Kompozit & Tersane Buhar', 180],
  [78, 'Karabük', 'Karadeniz', 90, 55, 45, 15, 380, 410, 92, 2600, 70, 20, 10, 'Bazalt & Kalker', 220, 'Demir-Çelik & Yüksek Sıcaklık Buhar', 235],
  [79, 'Kilis', 'Güneydoğu Anadolu', 290, 45, 10, 10, 0, 135, 48, 2400, 26, 24, 50, 'Bazalt', 190, 'Güneş Şarj & OSB Isı Ağı', 140],
  [80, 'Osmaniye', 'Akdeniz', 390, 340, 260, 20, 420, 590, 185, 2650, 58, 20, 22, 'Osmaniye/Ceyhan Bazaltı', 460, 'Çelik, Tekstil & OSB Buhar', 195],
  [81, 'Düzce', 'Karadeniz', 95, 65, 140, 25, 120, 390, 145, 2650, 56, 24, 20, 'Bazalt & Andezit', 180, 'Cam, Otomotiv & OSB Buhar', 180],
];

// Öncelikli iller için gerçekçi semt/ilçe ölçekleme kataloğu (İBB Açık Veri ve il dağılımlarına kalibre)
export const DISTRICT_CATALOG = {
  34: [
    { name: 'İkitelli / Başakşehir OSB', households: 165000, avgHHC: 3250, indShare: 1.45, infraShare: 0.12, tag: 'Yüksek Sanayi Buhar' },
    { name: 'Tuzla / Pendik Sanayi', households: 245000, avgHHC: 3150, indShare: 1.35, infraShare: 0.14, tag: 'Tersane & Lojistik' },
    { name: 'Esenyurt / Beylikdüzü', households: 340000, avgHHC: 3100, indShare: 0.85, infraShare: 0.18, tag: 'Yoğun Konut & Ticaret' },
    { name: 'Silivri / Çatalca OSB', households: 98000, avgHHC: 2850, indShare: 0.72, infraShare: 0.20, tag: 'Depolama & Bölgesel Isı' },
    { name: 'Ümraniye / Ataşehir', households: 310000, avgHHC: 3350, indShare: 0.65, infraShare: 0.22, tag: 'Ticaret & Veri Merkezi' },
  ],
  42: [
    { name: 'Karapınar (Güneş Üssü)', households: 18500, avgHHC: 2550, indShare: 0.45, infraShare: 0.65, tag: 'Güneş Fazlası Şarj Merkezi' },
    { name: 'Selçuklu / Konya OSB', households: 235000, avgHHC: 2850, indShare: 1.25, infraShare: 0.22, tag: 'Makine & Metal Proses Buhar' },
    { name: 'Ereğli OSB', households: 54000, avgHHC: 2650, indShare: 0.75, infraShare: 0.38, tag: 'Sanayi & Bölgesel Isı' },
    { name: 'Çumra Sanayi Havzası', households: 24000, avgHHC: 2500, indShare: 0.88, infraShare: 0.35, tag: 'Proses Buharı & Güneş' },
  ],
  35: [
    { name: 'Aliağa / Foça (RES + Bazalt)', households: 49000, avgHHC: 2950, indShare: 1.65, infraShare: 0.12, tag: 'Rüzgar + Bazalt Ocağı + Buhar' },
    { name: 'Kemalpaşa OSB', households: 44000, avgHHC: 2900, indShare: 1.38, infraShare: 0.24, tag: 'Sanayi Proses Buhar' },
    { name: 'Torbalı / Ödemiş', households: 112000, avgHHC: 2800, indShare: 0.95, infraShare: 0.30, tag: 'OSB Isı & İklimlendirme' },
    { name: 'Çeşme / Karaburun', households: 29000, avgHHC: 3400, indShare: 0.32, infraShare: 0.18, tag: 'Yüksek Rüzgar Üretim Odağı' },
  ],
  6: [
    { name: 'Sincan / ASO 1. OSB', households: 195000, avgHHC: 2950, indShare: 1.35, infraShare: 0.10, tag: 'Sanayi Proses Buharı' },
    { name: 'Gölbaşı (Andezit-Bazalt)', households: 56000, avgHHC: 3050, indShare: 0.55, infraShare: 0.30, tag: 'Taş Ocağı & Bölgesel Isıtma' },
    { name: 'Polatlı Sanayi', households: 46000, avgHHC: 2700, indShare: 0.72, infraShare: 0.32, tag: 'Güneş Şarj & Proses Isı' },
  ],
  7: [
    { name: 'Aksu / Serik Enerji Koridoru', households: 74000, avgHHC: 3350, indShare: 0.45, infraShare: 0.65, tag: 'Ticari Soğutma & Güneş Pil' },
    { name: 'Döşemealtı (Antalya OSB)', households: 31000, avgHHC: 3200, indShare: 1.15, infraShare: 0.22, tag: 'Sanayi Proses & Güneş' },
  ],
  63: [
    { name: 'Viranşehir / Siverek (GES+Bazalt)', households: 115000, avgHHC: 2650, indShare: 0.45, infraShare: 0.65, tag: 'Atıl Güneş + Karacadağ Bazaltı' },
    { name: 'Haliliye / Şanlıurfa OSB', households: 145000, avgHHC: 2800, indShare: 1.05, infraShare: 0.35, tag: 'Tekstil OSB & Proses Buhar' },
  ],
  38: [
    { name: 'İncesu (Bazalt + OSB)', households: 14000, avgHHC: 2650, indShare: 1.18, infraShare: 0.28, tag: 'Atık Bazalt Merkezi + Buhar' },
    { name: 'Melikgazi / Kayseri OSB', households: 210000, avgHHC: 2800, indShare: 1.28, infraShare: 0.14, tag: 'Mobilya/Metal Sanayi Buharı' },
  ],
  27: [
    { name: 'Şehitkamil / Başpınar OSB', households: 290000, avgHHC: 2950, indShare: 1.68, infraShare: 0.18, tag: 'Yüksek Tekstil & Polimer Buhar' },
    { name: 'Nizip Sanayi', households: 52000, avgHHC: 2650, indShare: 0.85, infraShare: 0.34, tag: 'OSB Isı & Güneş' },
  ],
  16: [
    { name: 'Nilüfer / Bursa OSB', households: 195000, avgHHC: 3100, indShare: 1.55, infraShare: 0.12, tag: 'Otomotiv/Tekstil Proses Buharı' },
    { name: 'İnegöl / Gemlik Sanayi', households: 112000, avgHHC: 2900, indShare: 1.25, infraShare: 0.18, tag: 'Kimya & Mobilya Buhar Hattı' },
  ],
  41: [
    { name: 'Gebze / Dilovası OSB', households: 198000, avgHHC: 3150, indShare: 1.95, infraShare: 0.06, tag: 'Çok Yüksek Sanayi Buhar Açığı' },
    { name: 'İzmit / Başiskele', households: 185000, avgHHC: 3050, indShare: 1.35, infraShare: 0.10, tag: 'Kimya & Liman Lojistiği' },
  ],
};

export const PROVINCES_DATA = RAW_PROVINCES.map(
  ([
    plate,
    name,
    region,
    solarMW,
    windMW,
    hydroMW,
    geoBioMW,
    thermalMW,
    baseDemandMW,
    householdsK,
    avgHHC_kWh,
    indPct,
    comPct,
    infraPct,
    rockType,
    quarryKt,
    focusSector,
    processTempC,
  ]) => {
    const districts = DISTRICT_CATALOG[plate] || [
      {
        name: `${name} Merkez / OSB`,
        households: Math.round(householdsK * 620),
        avgHHC: avgHHC_kWh,
        indShare: Number((indPct / 45).toFixed(2)),
        infraShare: Number((infraPct / 100).toFixed(2)),
        tag: 'Merkez Sanayi & Konut',
      },
      {
        name: `${name} Bölgesel Isı & Ticaret`,
        households: Math.round(householdsK * 380),
        avgHHC: Math.round(avgHHC_kWh * 0.9),
        indShare: Number((indPct / 110).toFixed(2)),
        infraShare: Number((infraPct / 60).toFixed(2)),
        tag: 'Bölgesel Isı & Ticari Yük',
      },
    ];

    // SHURA kısıt/fazla üretim yoğunluğu (0-100) & Tarım/Sera Isı İhtiyacı (0-100)
    const renMW = solarMW + windMW + hydroMW * 0.45 + geoBioMW * 0.35;
    const curtailmentScore = Math.min(98, Math.max(28, Math.round((renMW / Math.max(220, baseDemandMW * 0.85)) * 42 + (solarMW + windMW) / 65)));
    const agriHeatScore = Math.min(97, Math.max(32, Math.round(infraPct * 1.15 + (solarMW / 60) + (quarryKt > 400 ? 14 : 6))));
    const suitabilityScore = Math.min(98, Math.max(30, Math.round(0.52 * curtailmentScore + 0.48 * agriHeatScore)));

    return {
      plate,
      name,
      region,
      generationMix: { solarMW, windMW, hydroMW, geoBioMW, thermalMW },
      baseDemandMW,
      demandProfile: {
        households: householdsK * 1000,
        avgHouseholdKWhYear: avgHHC_kWh,
        industrySharePct: indPct,
        commercialSharePct: comPct,
        infraSharePct: infraPct,
      },
      rockQuarry: {
        rockType,
        wasteReserveKt: quarryKt,
        distanceKm: quarryKt > 450 ? 14 : 26,
      },
      thermalLoadProfile: {
        focusSector,
        processTempC,
      },
      suitability: {
        curtailmentScore,
        agriHeatScore,
        suitabilityScore,
        whyHere: `${name} (${region}) bölgesinde ${(solarMW + windMW).toLocaleString('tr-TR')} MW güneş/rüzgar kapasitesi ve ${quarryKt} kt ${rockType} atık rezervi; soğuk hava → 550°C taş → sıcak hava ısıtmasıyla yüksek tasarruf sağlar.`,
      },
      districts,
    };
  }
);

export const PROVINCE_BY_PLATE = Object.fromEntries(PROVINCES_DATA.map((p) => [p.plate, p]));

// "Nerede Kurmak Mantıklı?" En Yüksek Skorlu İlk 5 İl (Harita yıldız pinleri için koordinatlı)
const STAR_COORDS = {
  42: [37.949, 32.822],
  63: [37.381, 38.93],
  35: [38.495, 26.904],
  7: [36.561, 30.627],
  9: [37.672, 27.716],
  51: [37.947, 34.724],
  38: [38.686, 35.761],
  10: [39.759, 27.625],
  17: [39.985, 26.739],
  45: [38.802, 28.103],
  68: [38.446, 33.939],
  70: [37.059, 33.182],
  1: [37.145, 35.569],
  33: [36.56, 33.814],
};

export const TOP_5_SUITABLE_PROVINCES = PROVINCES_DATA.slice()
  .sort((a, b) => b.suitability.suitabilityScore - a.suitability.suitabilityScore)
  .slice(0, 5)
  .map((p) => ({
    ...p,
    lat: (STAR_COORDS[p.plate] || [39.0, 35.2])[0],
    lng: (STAR_COORDS[p.plate] || [39.0, 35.2])[1],
  }));

// Harita Katman 2: Kaynak & Tesis İşaretçileri (Pins)
export const FACILITY_PINS = [
  // Güneş / Rüzgar / Jeotermal Üretim Odakları
  {
    id: 'pin-karapinar',
    category: 'renewable',
    name: 'Karapınar GES Güneş Üssü (1.350 MW)',
    province: 'Konya',
    lat: 37.764,
    lng: 33.541,
    capacity: '1.350 MWp Güneş',
    detail: 'Öğle saatlerinde şebeke kısıtına takılan atıl güneş elektriğinin doğrudan 550°C bazalt bataryasına aktarılabileceği ana merkez.',
  },
  {
    id: 'pin-izmir-res',
    category: 'renewable',
    name: 'İzmir-Çeşme-Aliağa Rüzgar Koridoru',
    province: 'İzmir',
    lat: 38.68,
    lng: 26.86,
    capacity: '2.240 MW Rüzgar',
    detail: 'Gece 01:00–05:00 arası yüksek rüzgar üretim fazlasını ucuz tarifeden yakalayıp sanayi buharına dönüştürme odağı.',
  },
  {
    id: 'pin-canakkale-res',
    category: 'renewable',
    name: 'Çanakkale-Balıkesir Boğaz Rüzgar Sahası',
    province: 'Çanakkale',
    lat: 39.92,
    lng: 26.55,
    capacity: '1.460 MW Rüzgar',
    detail: 'Marmara akşam puantını dengelemek için Carnot Bataryası ile şebekeye pik destek noktası.',
  },
  {
    id: 'pin-urfa-ges',
    category: 'renewable',
    name: 'Şanlıurfa Viranşehir GES & Atatürk HES',
    province: 'Şanlıurfa',
    lat: 37.23,
    lng: 39.68,
    capacity: '1.640 MW Güneş + 2.400 MW HES',
    detail: 'Gün ortası atıl güneş ve hidroelektrik fazlasını akşam pik saatlerine kaydıran bölgesel depolama üssü.',
  },
  {
    id: 'pin-aydin-jes',
    category: 'renewable',
    name: 'Aydın-Denizli Jeotermal & Güneş Kuşağı',
    province: 'Aydın',
    lat: 37.85,
    lng: 27.95,
    capacity: '1.120 MW Jeotermal/Bio',
    detail: 'Jeotermal ön ısıtma + bazalt termal depolama ile OSB buhar hatlarında sıfır fosil yakıt.',
  },
  {
    id: 'pin-nigde-ges',
    category: 'renewable',
    name: 'Niğde Bor YEKA Güneş Alanı',
    province: 'Niğde',
    lat: 37.89,
    lng: 34.56,
    capacity: '1.060 MW Güneş',
    detail: 'İç Anadolu sanayi ve bölgesel ısıtma ağlarına doğrudan temiz ısı ve Carnot elektrik beslemesi.',
  },

  // Sanayi Bölgeleri (OSB)
  {
    id: 'pin-gebze-osb',
    category: 'industry',
    name: 'Gebze-Dilovası Sanayi & Proses Buhar OSB',
    province: 'Kocaeli',
    lat: 40.79,
    lng: 29.48,
    capacity: '3.120 MW Sanayi Yükü',
    detail: 'Türkiye’nin en yüksek buhar ve pik tarife açığına sahip bölgesinde tarife arbitrajı ve Carnot kojenerasyonu.',
  },
  {
    id: 'pin-ikitelli-osb',
    category: 'industry',
    name: 'İstanbul İkitelli-Tuzla Sanayi & Lojistik OSB',
    province: 'İstanbul',
    lat: 41.07,
    lng: 28.80,
    capacity: '6.450 MW Metropol Talebi',
    detail: 'Gece 02:00–05:00 ucuz PTF saatlerinde bazalta ısı yükleyip 17:00–22:00 puantında buhar sağlayarak şebeke yükünü hafifletir.',
  },
  {
    id: 'pin-bursa-osb',
    category: 'industry',
    name: 'Bursa Otomotiv, Tekstil & Boyahane OSB',
    province: 'Bursa',
    lat: 40.23,
    lng: 28.95,
    capacity: '2.840 MW Sanayi Yükü',
    detail: '195°C doymuş proses buharı ihtiyacını %95 verimle doğrudan taş bataryadan karşılar.',
  },
  {
    id: 'pin-gaziantep-osb',
    category: 'industry',
    name: 'Gaziantep Başpınar Tekstil & Polimer OSB',
    province: 'Gaziantep',
    lat: 37.16,
    lng: 37.31,
    capacity: '1.980 MW Pik Talep',
    detail: 'Tekstil boyahane ve sanayi buhar hatları için güneş şarjlı 580°C termal silo.',
  },
  {
    id: 'pin-ankara-osb',
    category: 'industry',
    name: 'Ankara Sincan 1. OSB & OSTİM',
    province: 'Ankara',
    lat: 39.96,
    lng: 32.57,
    capacity: '3.850 MW Başkent Talebi',
    detail: 'Akşam puant saatinde elektrik + proses ısısı (Carnot + Kojenerasyon) sağlayan merkez.',
  },
  {
    id: 'pin-aliaga-osb',
    category: 'industry',
    name: 'İzmir Aliağa Petrokimya & Demir-Çelik Bölgesi',
    province: 'İzmir',
    lat: 38.80,
    lng: 26.97,
    capacity: '3.480 MW İl Talebi',
    detail: 'Yakındaki rüzgar fazlalarını bazalt kırığında depolayıp 215°C yüksek basınçlı proses buharı sağlar.',
  },
  {
    id: 'pin-adana-osb',
    category: 'industry',
    name: 'Adana Hacı Sabancı OSB',
    province: 'Adana',
    lat: 36.99,
    lng: 35.56,
    capacity: '2.150 MW Sanayi Yükü',
    detail: 'Çukurova güneş fazlasıyla şarj edilip akşam pik saatlerinde kimya ve tekstil buharına aktarılır.',
  },

  // Atık Bazalt / Sabuntaşı Ocakları
  {
    id: 'pin-kayseri-quarry',
    category: 'quarry',
    name: 'Kayseri-İncesu Atık Bazalt Kırma Sahası',
    province: 'Kayseri',
    lat: 38.62,
    lng: 35.19,
    capacity: '1.180 kt Atık Bazalt (2–3 mm)',
    detail: 'Erciyes volkanik bazalt ocaklarından çıkan 2–3 mm kırma elek altı atıkları sıfır maliyetle 420 kWh_th/m³ termal dolgu malzemesine dönüşür.',
  },
  {
    id: 'pin-diyarbakir-quarry',
    category: 'quarry',
    name: 'Karacadağ Bazalt Atık Rezervi',
    province: 'Diyarbakır',
    lat: 37.82,
    lng: 39.91,
    capacity: '960 kt Yoğun Bazalt',
    detail: '2.800 kg/m³ yoğunluğa sahip yüksek özgül ısılı (950 J/kg·K) Karacadağ bazalt kırığı.',
  },
  {
    id: 'pin-hatay-quarry',
    category: 'quarry',
    name: 'Hassa-Osmaniye Volkanik Bazalt Ocağı',
    province: 'Hatay',
    lat: 36.80,
    lng: 36.52,
    capacity: '820 kt Atık Bazalt',
    detail: 'Çukurova ve İskenderun sanayi buhar tesislerine 20 km mesafede yerel sıfır-atık taş tedariki.',
  },
  {
    id: 'pin-eskisehir-quarry',
    category: 'quarry',
    name: 'Eskişehir-Kütahya Sabuntaşı & Serpantin Atığı',
    province: 'Eskişehir',
    lat: 39.62,
    lng: 30.42,
    capacity: '620 kt Sabuntaşı Atığı',
    detail: 'Yüksek ısı kapasiteli (980 J/kg·K) sabuntaşı maden pasa atıklarının döngüsel ekonomiye kazandırılması.',
  },
  {
    id: 'pin-tekirdag-quarry',
    category: 'quarry',
    name: 'Trakya-Çorlu Bazalt Kırma Tesisi',
    province: 'Tekirdağ',
    lat: 41.18,
    lng: 27.82,
    capacity: '520 kt Bazalt Kırığı',
    detail: 'İstanbul ve Marmara OSB’lerine en yakın bazalt termal batarya dolgu kaynağı.',
  },
];
