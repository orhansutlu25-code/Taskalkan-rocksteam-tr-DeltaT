# delta-t

Python ile veri analizini, TypeScript + Vite ile tek ekranlı web arayüzünü kullanan örnek bir çalışma ortamı.

## Klasörler

- `data/` - analiz için örnek CSV girdisi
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

Örnek CSV ile terminalden analiz çalıştırın:

```powershell
python analysis/analyze.py
```

Arayüzü açmak için önce Python API'sini başlatın:

```powershell
npm run api
```

İkinci terminalde web arayüzünü başlatın:

```powershell
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini açın. Üstteki dosya seçim alanından bir CSV seçip **Dosyayı Analiz Et** düğmesine tıklayın.

CSV dosyasının `date`, `category` ve `amount` sütunlarını içermesi gerekir.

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

