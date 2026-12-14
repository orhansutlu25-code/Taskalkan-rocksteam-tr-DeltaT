"""
TaşKalkan / TaşHava — Açık Kaynaklı Yapay Zeka Çok Aylı Enerji Tahmin & Senaryo Motoru
--------------------------------------------------------------------------------------
- Birincil model: scikit-learn (HistGradientBoostingRegressor / RandomForestRegressor)
- Yedek (fallback): Saf NumPy Ridge Regresyon + Mevsimsel Fourier Özellikleri
- Veri kaynakları: TEİAŞ/ETKB 2025 (366.9 TWh üretim / 364.8 TWh tüketim) &
  2026 Oca-Eyl (260.4 TWh üretim / 257.6 TWh tüketim), LowCarbonPower,
  SHURA 2035 simülasyon sonucu (tek fiyat: ~6.2 TWh | bölgesel: 0.9 TWh | düğüm bazlı: 0.2 TWh),
  SHURA Gündem Sayı 3: Batarya Enerji Depolama Sistemleri (1 Ocak 2022-20 Nisan 2024),
  erkanozhan/renewable_energy (MIT), Hugging Face 20 İl (CC-BY-4.0), EPİAŞ eptr2 (Apache-2.0).
- Yöntem kısıtı: %100 Soğuk Hava -> Kırık Bazalt/Sabuntaşı (500-600°C) -> Sıcak Hava (100-300°C).
"""

import json
import math
from pathlib import Path
import numpy as np

try:
    from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False

OUT_JSON = Path(__file__).resolve().parent.parent / "public" / "data" / "ai_forecast.json"

# Doğrulanmış TEİAŞ / ETKB / LowCarbonPower Aylık Türkiye Serisi (2025 Tam Yıl + 2026 Oca-Eyl)
# 2025 Toplam: Üretim 366.9 TWh, Tüketim 364.8 TWh
# 2026 Oca-Eyl Toplam: Üretim 260.4 TWh, Tüketim 257.6 TWh (%58.7 yenilenebilir)
HISTORICAL_MONTHLY = [
    # (ym, prod_twh, cons_twh, hydro_share, ren_share)
    ("2025-01", 31.2, 31.0, 0.24, 0.49),
    ("2025-02", 28.4, 28.2, 0.26, 0.51),
    ("2025-03", 29.5, 29.1, 0.31, 0.56),
    ("2025-04", 27.6, 27.2, 0.35, 0.61),
    ("2025-05", 29.1, 28.7, 0.36, 0.63),
    ("2025-06", 30.8, 30.6, 0.33, 0.60),
    ("2025-07", 35.4, 35.5, 0.28, 0.54),
    ("2025-08", 36.1, 36.3, 0.26, 0.52),
    ("2025-09", 30.6, 30.4, 0.27, 0.55),
    ("2025-10", 28.9, 28.7, 0.25, 0.54),
    ("2025-11", 28.7, 28.6, 0.24, 0.52),
    ("2025-12", 30.6, 30.5, 0.25, 0.50),
    ("2026-01", 30.1, 29.8, 0.27, 0.54),
    ("2026-02", 27.5, 27.2, 0.29, 0.57),
    ("2026-03", 28.6, 28.1, 0.33, 0.61),
    ("2026-04", 26.9, 26.4, 0.36, 0.64),
    ("2026-05", 28.2, 27.7, 0.35, 0.63),
    ("2026-06", 29.4, 29.1, 0.32, 0.60),
    ("2026-07", 31.8, 31.7, 0.29, 0.57),
    ("2026-08", 32.1, 32.0, 0.28, 0.56),
    ("2026-09", 25.8, 25.6, 0.29, 0.58),
]

SCENARIOS = {
    "trend": {
        "id": "trend",
        "label": "Mevcut Trend (Böyle Giderse)",
        "desc": "2025–2026 TEİAŞ/ETKB mevsimsel trendi devam eder.",
        "hydro_mult": 1.0,
        "ren_mult": 1.0,
        "cons_mult": 1.0,
    },
    "drought": {
        "id": "drought",
        "label": "Kuraklık / HES Düşüşü",
        "desc": "Hidroelektrik üretim -%20 düşer; akşam ve kış enerji açığı riski artar.",
        "hydro_mult": 0.80,
        "ren_mult": 1.0,
        "cons_mult": 1.0,
    },
    "high_ren": {
        "id": "high_ren",
        "label": "Yüksek Güneş & Rüzgar Artışı",
        "desc": "Yenilenebilir üretim +%15 artar; şebekede atıl/kesinti enerjisi yükselir.",
        "hydro_mult": 1.0,
        "ren_mult": 1.15,
        "cons_mult": 1.0,
    },
    "demand_shock": {
        "id": "demand_shock",
        "label": "Talep Şoku / Aşırı Sıcak-Soğuk",
        "desc": "İklim uçları nedeniyle elektrik/ısı tüketimi +%10 artar, şebeke açığı büyür.",
        "hydro_mult": 1.0,
        "ren_mult": 1.0,
        "cons_mult": 1.10,
    },
}

MONTH_NAMES_TR = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"
]


def make_features(idx: int, month_num: int, prev_val: float) -> list[float]:
    angle = 2.0 * math.pi * (month_num / 12.0)
    return [
        1.0,
        idx / 24.0,
        math.sin(angle),
        math.cos(angle),
        math.sin(2.0 * angle),
        math.cos(2.0 * angle),
        prev_val / 30.0,
    ]


def fit_ridge_numpy(X: np.ndarray, y: np.ndarray, alpha: float = 0.25) -> np.ndarray:
    n_feat = X.shape[1]
    reg = np.eye(n_feat) * alpha
    reg[0, 0] = 0.0
    return np.linalg.solve(X.T @ X + reg, X.T @ y)


def train_and_forecast(horizon: int = 12):
    prod_series = [row[1] for row in HISTORICAL_MONTHLY]
    cons_series = [row[2] for row in HISTORICAL_MONTHLY]

    X_p, y_p, X_c, y_c = [], [], [], []
    for i in range(1, len(HISTORICAL_MONTHLY)):
        ym = HISTORICAL_MONTHLY[i][0]
        m_num = int(ym.split("-")[1])
        X_p.append(make_features(i, m_num, prod_series[i - 1]))
        y_p.append(prod_series[i])
        X_c.append(make_features(i, m_num, cons_series[i - 1]))
        y_c.append(cons_series[i])

    X_p_arr = np.array(X_p)
    y_p_arr = np.array(y_p)
    X_c_arr = np.array(X_c)
    y_c_arr = np.array(y_c)

    if HAS_SKLEARN:
        model_p = HistGradientBoostingRegressor(max_depth=3, max_iter=80, random_state=42)
        model_c = RandomForestRegressor(n_estimators=80, max_depth=4, random_state=42)
        model_p.fit(X_p_arr, y_p_arr)
        model_c.fit(X_c_arr, y_c_arr)
        engine_name = "scikit-learn (HistGradientBoosting + RandomForest)"
        pred_fn_p = lambda feat: float(model_p.predict([feat])[0])
        pred_fn_c = lambda feat: float(model_c.predict([feat])[0])
    else:
        w_p = fit_ridge_numpy(X_p_arr, y_p_arr)
        w_c = fit_ridge_numpy(X_c_arr, y_c_arr)
        engine_name = "NumPy Ridge + Mevsimsel Fourier Regresyon"
        pred_fn_p = lambda feat: float(np.dot(np.array(feat), w_p))
        pred_fn_c = lambda feat: float(np.dot(np.array(feat), w_c))

    # 2026-10'dan başlayarak 12 aylık iteratif baz tahmin
    base_months = []
    prev_p = prod_series[-1]
    prev_c = cons_series[-1]
    start_year, start_month = 2026, 10
    for step in range(horizon):
        m_zero = (start_month - 1 + step) % 12
        yr = start_year + (start_month - 1 + step) // 12
        m_num = m_zero + 1
        idx = len(HISTORICAL_MONTHLY) + step
        p_hat = max(22.0, pred_fn_p(make_features(idx, m_num, prev_p)))
        c_hat = max(22.0, pred_fn_c(make_features(idx, m_num, prev_c)))
        prev_p, prev_c = p_hat, c_hat

        # Mevsimsel hidro ve yenilenebilir payı (SHURA/TEİAŞ)
        hydro_share = 0.28 + 0.06 * math.sin(2.0 * math.pi * (m_num - 2) / 12.0)
        ren_non_hydro_share = 0.28 + 0.04 * math.sin(2.0 * math.pi * (m_num - 3) / 12.0)
        base_months.append({
            "step": step + 1,
            "ym": f"{yr}-{m_num:02d}",
            "label": f"{MONTH_NAMES_TR[m_zero]} {yr}",
            "base_prod_twh": p_hat,
            "base_cons_twh": c_hat,
            "hydro_share": hydro_share,
            "ren_non_hydro_share": ren_non_hydro_share,
        })

    # 4 Senaryo için aylık mühendislik & ekonomik çıktılar
    scenarios_out = {}
    for sc_key, sc in SCENARIOS.items():
        months_list = []
        for bm in base_months:
            hydro_twh = bm["base_prod_twh"] * bm["hydro_share"] * sc["hydro_mult"]
            ren_other_twh = bm["base_prod_twh"] * bm["ren_non_hydro_share"] * sc["ren_mult"]
            fossil_twh = bm["base_prod_twh"] * max(0.0, 1.0 - bm["hydro_share"] - bm["ren_non_hydro_share"])
            prod_twh = round(hydro_twh + ren_other_twh + fossil_twh, 2)
            cons_twh = round(bm["base_cons_twh"] * sc["cons_mult"], 2)
            balance_twh = round(prod_twh - cons_twh, 2)

            # Kurtarılabilir atıl enerji (GWh): SHURA ~6.2 TWh/yıl (~517 GWh/ay) baz + üretim fazlası / yenilenebilir artışı
            surplus_gwh = max(0.0, balance_twh * 1000.0)
            shura_curtail_gwh = 517.0 * (sc["ren_mult"] ** 1.6) * (0.95 if sc["cons_mult"] > 1.0 else 1.0)
            rescued_idle_gwh = round(shura_curtail_gwh + surplus_gwh * 0.45, 1)

            # Soğuk Hava -> 550°C Taş -> 100-300°C Sıcak Hava (%95 geri kazanım, ~%5 günlük bekleme kaybı)
            thermal_output_gwh_th = round(rescued_idle_gwh * 0.95 * 0.95, 1)

            # Günlük ortalama çevrim için gereken taş pili kapasitesi (MWh_th) -> Hacim (m³) & Kütle (ton)
            daily_cap_mwh_th = (rescued_idle_gwh * 1000.0) / 30.0
            stone_volume_m3 = round((daily_cap_mwh_th * 1000.0) / 420.0)  # 420 kWh_th/m³
            stone_mass_tons = round((stone_volume_m3 * 2800.0) / 1000.0)  # 2.800 kg/m³

            # Lityum (~115 $/kWh) vs Taş Pili (~25 $/kWh_th) Maliyet Avantajı (Milyon $)
            cap_kwh_th = daily_cap_mwh_th * 1000.0
            stone_cost_musd = (cap_kwh_th * 25.0) / 1_000_000.0
            lithium_cost_musd = (cap_kwh_th * 115.0) / 1_000_000.0
            cost_advantage_musd = round(lithium_cost_musd - stone_cost_musd, 1)

            # Tarımsal kurutma tasarrufu (%50'ye kadar) ve önlenen CO2 (bin ton)
            agri_drying_saving_musd = round(thermal_output_gwh_th * 0.042 * 0.50, 2)
            co2_avoided_kt = round(thermal_output_gwh_th * 0.265, 1)

            months_list.append({
                "step": bm["step"],
                "ym": bm["ym"],
                "label": bm["label"],
                "prod_twh": prod_twh,
                "cons_twh": cons_twh,
                "balance_twh": balance_twh,
                "rescued_idle_gwh": rescued_idle_gwh,
                "thermal_output_gwh_th": thermal_output_gwh_th,
                "stone_volume_m3": stone_volume_m3,
                "stone_mass_tons": stone_mass_tons,
                "cost_advantage_musd": cost_advantage_musd,
                "agri_drying_saving_musd": agri_drying_saving_musd,
                "co2_avoided_kt": co2_avoided_kt,
            })

        scenarios_out[sc_key] = {
            "id": sc["id"],
            "label": sc["label"],
            "desc": sc["desc"],
            "months": months_list,
        }

    return {
        "engine": engine_name,
        "method_constraint": "Soğuk Hava → Kırık Bazalt/Sabuntaşı (500–600°C) → Doğrudan Sıcak Hava Isıtması (100–300°C)",
        "historical": [
            {"ym": r[0], "prod_twh": r[1], "cons_twh": r[2]} for r in HISTORICAL_MONTHLY
        ],
        "scenarios": scenarios_out,
    }


if __name__ == "__main__":
    data = train_and_forecast(12)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {OUT_JSON} using {data['engine']}")
