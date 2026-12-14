# delta-t

Python ile veri analizini, TypeScript + Vite ile tek ekranlı web arayüzünü kullanan örnek bir çalışma ortamı.

## Klasörler

- `data/` - örnek CSV ve 52.584 saatlik kayıttan oluşan enerji veri seti (`full_data.csv`)
- `analysis/analyze.py` - veriyi temizler, CSV/JSON çıktıları üretir ve grafik oluşturur
- `public/data/` - analiz sonuçlarının web arayüzüne aktarıldığı klasör
- `src/` - TypeScript arayüzü

## Ön koşullar

- Python 3.10 veya üzeri
- Node.js 20 veya üzeri

## Kurulum

Python bağımlılıklarını kur:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Node.js bağımlılıklarını kur:

```powershell
npm install
```

## Çalıştırma

Örnek CSV ile Python analizini çalıştırın:

```powershell
python analysis/analyze.py
```

Web arayüzünü başlatın:

```powershell
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini açın. Dosya seçim alanından `data/full_data.csv` dosyasını seçip **Dosyayı Analiz Et** düğmesine tıklayın. Arayüz CSV'yi tarayıcıda okur; `npm run api` başlatmak gerekmez.

Bu veri seti saatlik enerji tüketimi, üretimi ve kaynak değerlerini içerir. Arayüzde gruplama ve sayısal değer sütunlarını seçebilirsiniz. Python `analysis/analyze.py` örneği ise `date`, `category` ve `amount` sütunlu `data/sample.csv` dosyasını kullanır.

Üretim derlemesi:

```powershell
npm run build
npm run preview
```

## Analiz akışı

`analysis/analyze.py` kaynak CSV'yi okur, eksik sayısal değerleri temizler, tarihleri dönüştürür, kategorilere göre toplamları hesaplar ve şu çıktıları üretir:

- `public/data/summary.csv`
- `public/data/summary.json`
- `public/data/sales.png`

