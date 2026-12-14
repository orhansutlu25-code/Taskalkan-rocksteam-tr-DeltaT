import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST_ST = ROOT / "dist-standalone"
GEO = (ROOT / "public" / "data" / "tr-cities.json").read_text(encoding="utf-8")
AI_JSON = (ROOT / "public" / "data" / "ai_forecast.json").read_text(encoding="utf-8")
CSS = (DIST_ST / "style.css").read_text(encoding="utf-8")
JS = (DIST_ST / "bundle.js").read_text(encoding="utf-8")

# Tek dosyalık, sunucusuz (file://) çalışan tam HTML
standalone_html = f"""<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TaşKalkan (RockSteam-TR) — COP31 Temiz Enerji & Atık Taş Termal Batarya Haritası</title>
    <style>{CSS}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>window.__TR_CITIES_GEOJSON__ = {GEO}; window.__AI_FORECAST_DATA__ = {AI_JSON};</script>
    <script>{JS}</script>
  </body>
</html>
"""

OUT_DIR = ROOT / "dist-standalone"
OUT_DIR.mkdir(parents=True, exist_ok=True)
html_path = OUT_DIR / "TaşKalkan-Harita.html"
html_path.write_text(standalone_html, encoding="utf-8")

readme = """TaşKalkan (RockSteam-TR) — Kurulumsuz Tarayıcı Sürümü
======================================================
1. Bu ZIP dosyasını Windows'ta bir klasöre çıkartın (Sağ tık -> Tümünü Ayıkla).
2. Klasör içindeki "TaşKalkan-Harita.html" dosyasına çift tıklayın veya Chrome/Edge tarayıcısına sürükleyip bırakın.
3. Sunucu, Node.js veya Vite kurulumu gerekmez. Harita ve veriler çevrimdışı açılır; web fontları internet bağlantısı varsa yüklenir.
"""
(OUT_DIR / "BENI-OKU.txt").write_text(readme, encoding="utf-8")

ZIP_OUT = OUT_DIR / "taskalkan-rocksteam-tr-hazir.zip"
with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(html_path, "TaşKalkan-Harita.html")
    z.write(OUT_DIR / "BENI-OKU.txt", "BENI-OKU.txt")

print("STANDALONE_HTML_BYTES:", html_path.stat().st_size)
print("ZIP_BYTES:", ZIP_OUT.stat().st_size)
