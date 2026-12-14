# Delta-T Veri Panosu

CSV dosyalarını tarayıcıda incelemek, sütunlara göre gruplamak ve grafik oluşturmak için TypeScript + Vite arayüzü. Depoda ayrıca örnek bir Python analiz betiği ve isteğe bağlı FastAPI servisi bulunur.

## Özellikler

- CSV dosyası seçip ilk 20 satırını önizleme
- Gruplama ve sayısal değer sütunlarını arayüzden seçme
- Toplam, ortalama ve kayıt sayılarını tabloda görme
- Grafiği PNG olarak indirme

Arayüz seçilen CSV'yi tarayıcıda okur; arayüzü kullanmak için Python API'sini başlatmak gerekmez.

## Depodaki veri

- `data/full_data.csv` - 2018'den başlayan saatlik enerji tüketimi, üretimi ve kaynak değerleri
- `data/archive.zip` - aynı veri setinin gönderilen özgün arşivi
- `data/sample.csv` - Python analiz betiğiyle uyumlu örnek veri (`date`, `category`, `amount` sütunları)

`full_data.csv` arayüzde açılabilir. Python betiği ve API ise `date`, `category`, `amount` sütunlarını bekler; enerji CSV'sini doğrudan bu iki bileşene vermeyin.

## Gereksinimler

- Arayüz için Node.js 20 veya üzeri
- Python analiz betiği/API için Python 3.10 veya üzeri

## Kurulum

Proje klasöründe Node.js paketlerini kurun:

```powershell
npm install
```

Python betiğini veya API'yi kullanacaksanız ayrıca Python bağımlılıklarını kurun:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Web arayüzünü çalıştırma

```powershell
npm run dev
```

Terminalde görünen yerel adresi (genellikle `http://localhost:5173`) tarayıcıda açın. **CSV dosyası** alanından `data/full_data.csv` veya kendi CSV dosyanızı seçin ve **Dosyayı Analiz Et** düğmesine basın. Gruplama ve değer alanlarını değiştirerek sonucu inceleyebilir, grafiği PNG olarak indirebilirsiniz.

CSV'nin ilk satırı sütun başlıkları olmalı; sonraki satırlarda aynı sayıda sütun bulunmalıdır. Toplanabilir değer seçeneği görünmesi için sütundaki dolu değerlerin sayısal olması gerekir.

## Python analiz betiği

Örnek veriyle kategori toplamı, ortalama ve kayıt sayısını hesaplar; CSV, JSON ve PNG çıktıları `public/data/` klasörüne yazar:

```powershell
python analysis/analyze.py
```

Betik `date`, `category` ve `amount` başlıklarını bekler. Uyumlu başka bir CSV için:

```powershell
python analysis/analyze.py --input data/sample.csv --output public/data --chart public/data/sales.png
```

## İsteğe bağlı API

API, aynı `date`, `category` ve `amount` sütunlarına sahip CSV dosyalarını işler. Arayüz API'yi çağırmaz; API'yi ayrı test etmek veya kullanmak için:

```powershell
npm run api
```

Sağlık kontrolü `http://127.0.0.1:8000/api/health`, analiz uç noktası ise `POST /api/analyze` adresidir. Analiz isteğinde CSV dosyasını `file` adlı multipart alanıyla gönderin.

## Üretim derlemesi

```powershell
npm run build
npm run preview
```
