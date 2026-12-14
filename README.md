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

Analizi çalıştırın. Üretilen dosyalar `public/data/` klasörüne yazılır:

```powershell
python analysis/analyze.py
```

Önce varsayılan örnek veriyle grafikleri oluşturmak için:

```powershell
python analysis/analyze.py --input data/sample.csv --output public/data --chart public/data/sales.png
```

Web arayüzünü başlatın:

```powershell
npm run dev
```

Tarayıcıda Vite'nin verdiği adresi açın (varsayılan olarak `http://localhost:5173`).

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

