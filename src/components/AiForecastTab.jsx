import React, { useEffect, useMemo, useRef } from 'react';
import Chart from 'chart.js/auto';
import { BrainCircuit, ExternalLink, Database, Flame, Mountain, CloudOff, DollarSign, MapPin } from 'lucide-react';
import { OPEN_DATA_SOURCES, PROVINCE_BY_PLATE, PROVINCES_DATA } from '../data/turkeyEnergyData';

const HORIZONS = [1, 2, 3, 6, 12];

// Ulusal toplam kurulu kapasite & baz talep referansı (şehir ölçekleme için)
const TOTAL_SOLAR = PROVINCES_DATA.reduce((s, p) => s + p.generationMix.solarMW, 0);
const TOTAL_WIND = PROVINCES_DATA.reduce((s, p) => s + p.generationMix.windMW, 0);
const TOTAL_HYDRO = PROVINCES_DATA.reduce((s, p) => s + p.generationMix.hydroMW, 0);
const TOTAL_OTHER_GEN = PROVINCES_DATA.reduce((s, p) => s + p.generationMix.geoBioMW + p.generationMix.thermalMW, 0);
const TOTAL_GEN_MW = TOTAL_SOLAR + TOTAL_WIND + TOTAL_HYDRO + TOTAL_OTHER_GEN;
const TOTAL_DEMAND_MW = PROVINCES_DATA.reduce((s, p) => s + p.baseDemandMW, 0);

function scaleMonthToProvince(monthRow, prov, scenarioKey) {
  if (!prov) return { ...monthRow, unit: 'TWh', prod_val: monthRow.prod_twh, cons_val: monthRow.cons_twh, bal_val: monthRow.balance_twh };

  const hydroMult = scenarioKey === 'drought' ? 0.8 : 1.0;
  const renMult = scenarioKey === 'high_ren' ? 1.15 : 1.0;
  const consMult = scenarioKey === 'demand_shock' ? 1.1 : 1.0;

  // İlin kendi kaynak ağırlıklarına göre üretim payı (MWh -> GWh)
  const provWeightedGen =
    prov.generationMix.hydroMW * 0.45 * hydroMult +
    (prov.generationMix.solarMW + prov.generationMix.windMW) * 0.38 * renMult +
    (prov.generationMix.geoBioMW + prov.generationMix.thermalMW) * 0.58;
  const natWeightedGen =
    TOTAL_HYDRO * 0.45 * hydroMult +
    (TOTAL_SOLAR + TOTAL_WIND) * 0.38 * renMult +
    TOTAL_OTHER_GEN * 0.58;

  const prodShare = provWeightedGen / Math.max(1, natWeightedGen);
  const consShare = prov.baseDemandMW / Math.max(1, TOTAL_DEMAND_MW);

  const prodGWh = Number((monthRow.prod_twh * 1000 * prodShare).toFixed(1));
  const consGWh = Number((monthRow.cons_twh * 1000 * consShare * (consMult / (scenarioKey === 'demand_shock' ? 1.1 : 1.0))).toFixed(1));
  const balGWh = Number((prodGWh - consGWh).toFixed(1));

  // Şehir bazlı kurtarılabilir atıl enerji & taş pili boyutlandırması
  const suitWeight = prov.suitability.curtailmentScore / 100;
  const renShare = (prov.generationMix.solarMW + prov.generationMix.windMW + prov.generationMix.hydroMW * 0.35) /
    Math.max(1, TOTAL_SOLAR + TOTAL_WIND + TOTAL_HYDRO * 0.35);

  const rescuedGWh = Number(
    (monthRow.rescued_idle_gwh * (0.65 * renShare + 0.35 * (suitWeight / 65)) + Math.max(0, balGWh) * 0.25).toFixed(1)
  );
  const thermalGWhTh = Number((rescuedGWh * 0.95 * 0.95).toFixed(1));
  const dailyCapMWhTh = (rescuedGWh * 1000) / 30;
  const stoneVolM3 = Math.max(120, Math.round((dailyCapMWhTh * 1000) / 420));
  const stoneTons = Math.round((stoneVolM3 * 2800) / 1000);
  const costAdvMUSD = Number((((dailyCapMWhTh * 1000) * (115 - 25)) / 1_000_000).toFixed(2));
  const agriSavingMUSD = Number((thermalGWhTh * 0.042 * 0.5).toFixed(2));
  const co2Kt = Number((thermalGWhTh * 0.265).toFixed(2));

  return {
    ...monthRow,
    unit: 'GWh',
    prod_val: prodGWh,
    cons_val: consGWh,
    bal_val: balGWh,
    rescued_idle_gwh: rescuedGWh,
    thermal_output_gwh_th: thermalGWhTh,
    stone_volume_m3: stoneVolM3,
    stone_mass_tons: stoneTons,
    cost_advantage_musd: costAdvMUSD,
    agri_drying_saving_musd: agriSavingMUSD,
    co2_avoided_kt: co2Kt,
  };
}

export default function AiForecastTab({
  forecastData,
  scenarioKey,
  onScenarioChange,
  horizonMonths,
  onHorizonChange,
  selectedPlate,
  onSelectPlate,
}) {
  const chartCanvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  // selectedPlate === 0 -> Türkiye Geneli; 1..81 -> Şehir Bazlı
  const activeProv = selectedPlate === 0 ? null : PROVINCE_BY_PLATE[selectedPlate] || PROVINCE_BY_PLATE[42];
  const scenario = forecastData?.scenarios?.[scenarioKey];

  const visibleMonths = useMemo(() => {
    if (!scenario) return [];
    return scenario.months.slice(0, horizonMonths).map((m) => scaleMonthToProvince(m, activeProv, scenarioKey));
  }, [scenario, horizonMonths, activeProv, scenarioKey]);

  const summary = useMemo(() => {
    if (!visibleMonths.length) return null;
    const totalProd = visibleMonths.reduce((s, m) => s + m.prod_val, 0);
    const totalCons = visibleMonths.reduce((s, m) => s + m.cons_val, 0);
    const totalBalance = totalProd - totalCons;
    const totalRescuedGWh = visibleMonths.reduce((s, m) => s + m.rescued_idle_gwh, 0);
    const totalThermalGWhTh = visibleMonths.reduce((s, m) => s + m.thermal_output_gwh_th, 0);
    const peakStoneTons = Math.max(...visibleMonths.map((m) => m.stone_mass_tons));
    const peakVolumeM3 = Math.max(...visibleMonths.map((m) => m.stone_volume_m3));
    const avgCostAdvantageMUSD = visibleMonths.reduce((s, m) => s + m.cost_advantage_musd, 0) / visibleMonths.length;
    const totalAgriSavingMUSD = visibleMonths.reduce((s, m) => s + m.agri_drying_saving_musd, 0);
    const totalCo2Kt = visibleMonths.reduce((s, m) => s + m.co2_avoided_kt, 0);

    return {
      unit: activeProv ? 'GWh' : 'TWh',
      totalProd: Number(totalProd.toFixed(1)),
      totalCons: Number(totalCons.toFixed(1)),
      totalBalance: Number(totalBalance.toFixed(1)),
      totalRescuedGWh: Math.round(totalRescuedGWh),
      totalThermalGWhTh: Math.round(totalThermalGWhTh),
      peakStoneTons,
      peakVolumeM3,
      avgCostAdvantageMUSD: Number(avgCostAdvantageMUSD.toFixed(2)),
      totalAgriSavingMUSD: Number(totalAgriSavingMUSD.toFixed(2)),
      totalCo2Kt: Number(totalCo2Kt.toFixed(1)),
    };
  }, [visibleMonths, activeProv]);

  // Seçili senaryo & ufuk için en yüksek taş pil potansiyelli / en çok etkilenen 8 şehir sıralaması
  const cityRankings = useMemo(() => {
    if (!scenario) return [];
    const baseSlice = scenario.months.slice(0, horizonMonths);
    return PROVINCES_DATA.map((p) => {
      const scaled = baseSlice.map((m) => scaleMonthToProvince(m, p, scenarioKey));
      const bal = scaled.reduce((s, m) => s + m.bal_val, 0);
      const therm = scaled.reduce((s, m) => s + m.thermal_output_gwh_th, 0);
      const tons = Math.max(...scaled.map((m) => m.stone_mass_tons));
      const co2 = scaled.reduce((s, m) => s + m.co2_avoided_kt, 0);
      return {
        plate: p.plate,
        name: p.name,
        region: p.region,
        balanceGWh: Number(bal.toFixed(1)),
        thermalGWhTh: Math.round(therm),
        stoneTons: tons,
        co2Kt: Number(co2.toFixed(1)),
      };
    })
      .sort((a, b) => b.thermalGWhTh - a.thermalGWhTh)
      .slice(0, 8);
  }, [scenario, horizonMonths, scenarioKey]);

  useEffect(() => {
    if (!chartCanvasRef.current || !forecastData || !visibleMonths.length) return;
    if (chartInstanceRef.current) chartInstanceRef.current.destroy();

    const histTail = forecastData.historical.slice(-6).map((h) => {
      if (!activeProv) return { ym: h.ym, p: h.prod_twh, c: h.cons_twh };
      const prodShare =
        (activeProv.generationMix.hydroMW * 0.45 +
          (activeProv.generationMix.solarMW + activeProv.generationMix.windMW) * 0.38 +
          (activeProv.generationMix.geoBioMW + activeProv.generationMix.thermalMW) * 0.58) /
        Math.max(1, TOTAL_GEN_MW * 0.48);
      const consShare = activeProv.baseDemandMW / Math.max(1, TOTAL_DEMAND_MW);
      return {
        ym: h.ym,
        p: Number((h.prod_twh * 1000 * prodShare).toFixed(1)),
        c: Number((h.cons_twh * 1000 * consShare).toFixed(1)),
      };
    });

    const unit = activeProv ? 'GWh' : 'TWh';
    const labels = [...histTail.map((h) => h.ym), ...visibleMonths.map((m) => m.label)];
    const prodPoints = [...histTail.map((h) => h.p), ...visibleMonths.map((m) => m.prod_val)];
    const consPoints = [...histTail.map((h) => h.c), ...visibleMonths.map((m) => m.cons_val)];
    const balPoints = [
      ...histTail.map((h) => Number((h.p - h.c).toFixed(2))),
      ...visibleMonths.map((m) => m.bal_val),
    ];

    chartInstanceRef.current = new Chart(chartCanvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: `Üretim (${unit})`,
            data: prodPoints,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.12)',
            fill: true,
            tension: 0.3,
            borderWidth: 2.4,
            yAxisID: 'yVal',
          },
          {
            label: `Tüketim (${unit})`,
            data: consPoints,
            borderColor: '#f59e0b',
            borderDash: [5, 4],
            tension: 0.3,
            borderWidth: 2.2,
            yAxisID: 'yVal',
          },
          {
            type: 'bar',
            label: `Fazla / Açık (${unit})`,
            data: balPoints,
            backgroundColor: balPoints.map((v) => (v >= 0 ? 'rgba(56,189,248,0.55)' : 'rgba(239,68,68,0.65)')),
            borderRadius: 4,
            yAxisID: 'yBal',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11.5 } } } },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 10.5 } }, grid: { color: 'rgba(148,163,184,0.08)' } },
          yVal: {
            type: 'linear',
            position: 'left',
            title: { display: true, text: `Aylık Üretim / Tüketim (${unit})`, color: '#94a3b8' },
            ticks: { color: '#94a3b8' },
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
          yBal: {
            type: 'linear',
            position: 'right',
            title: { display: true, text: `Net Fazla / Açık (${unit})`, color: '#38bdf8' },
            ticks: { color: '#38bdf8' },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    };
  }, [forecastData, visibleMonths, activeProv]);

  if (!forecastData || !scenario || !summary) {
    return <div className="tab-page">Yapay zeka tahmin verisi yükleniyor...</div>;
  }

  return (
    <div className="tab-page">
      {/* Üst Kontroller: Şehir Seçici + Ufuk + 4 Senaryo */}
      <div className="panel-card" style={{ marginBottom: 16 }}>
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="panel-title">
            <BrainCircuit size={17} color="#a855f7" />
            <span>Şehir Bazlı Yapay Zeka Gelecek Tahmini ve Senaryolar</span>
            <span className="badge badge-cyan">{forecastData.engine}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} color="#fbbf24" />
              <select
                value={selectedPlate}
                onChange={(e) => onSelectPlate(Number(e.target.value))}
                style={{
                  background: '#090e1a',
                  color: '#fbbf24',
                  border: '1px solid rgba(245,158,11,0.45)',
                  borderRadius: 8,
                  padding: '5px 10px',
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                <option value={0}>🇹🇷 Türkiye Geneli (TWh)</option>
                {PROVINCES_DATA.slice()
                  .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
                  .map((p) => (
                    <option key={p.plate} value={p.plate}>
                      {p.name} ({p.plate}) — GWh Bazlı
                    </option>
                  ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {HORIZONS.map((h) => (
                <button
                  key={h}
                  onClick={() => onHorizonChange(h)}
                  className={`toggle-pill ${horizonMonths === h ? 'active' : ''}`}
                  style={{ marginBottom: 0, padding: '5px 11px', fontWeight: 700 }}
                >
                  {h} Ay
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
            {Object.values(forecastData.scenarios).map((sc) => {
              const active = scenarioKey === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => onScenarioChange(sc.id)}
                  className={`mode-btn ${active ? 'active' : ''}`}
                  style={{ marginBottom: 0 }}
                >
                  <div style={{ fontWeight: 800, fontSize: 13, color: active ? '#fbbf24' : '#f8fafc' }}>{sc.label}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4, lineHeight: 1.4 }}>{sc.desc}</div>
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: 10, fontSize: 11.5, color: '#cbd5e1' }}>
            <b>Seçili Kapsam:</b> {activeProv ? `${activeProv.name} (${activeProv.region})` : 'Türkiye Geneli'} •{' '}
            <b>Tek Yöntem:</b> {forecastData.method_constraint} • <b>%90–99 verim</b>, <b>~%5</b> günlük kayıp.
          </div>
        </div>
      </div>

      {/* Özet KPI Kartları */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">{activeProv ? activeProv.name : 'Türkiye'} {horizonMonths} Aylık Üretim / Tüketim</div>
            <div className="kpi-value mono" style={{ color: summary.totalBalance >= 0 ? '#34d399' : '#f87171', fontSize: 18 }}>
              {summary.totalProd} / {summary.totalCons} {summary.unit}
            </div>
            <div className="kpi-sub">
              Net Denge: <b>{summary.totalBalance >= 0 ? `+${summary.totalBalance}` : summary.totalBalance} {summary.unit}</b>
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(56,189,248,0.14)', color: '#38bdf8' }}>
            <BrainCircuit size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Soğuk → Sıcak Hava Isıl Çıktısı</div>
            <div className="kpi-value mono" style={{ color: '#fbbf24', fontSize: 18 }}>
              {summary.totalThermalGWhTh.toLocaleString('tr-TR')} GWh<sub>th</sub>
            </div>
            <div className="kpi-sub">
              Kurtarılan atıl enerji: {summary.totalRescuedGWh.toLocaleString('tr-TR')} GWh
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(245,158,11,0.14)', color: '#fbbf24' }}>
            <Flame size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Gereken Taş Pili & Hacim</div>
            <div className="kpi-value mono" style={{ color: '#e2e8f0', fontSize: 18 }}>
              {summary.peakStoneTons.toLocaleString('tr-TR')} ton
            </div>
            <div className="kpi-sub">
              {summary.peakVolumeM3.toLocaleString('tr-TR')} m³ bazalt (420 kWh<sub>th</sub>/m³)
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(148,163,184,0.14)', color: '#cbd5e1' }}>
            <Mountain size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Lityuma Göre Avantaj & Tasarruf</div>
            <div className="kpi-value mono" style={{ color: '#34d399', fontSize: 18 }}>
              ${summary.avgCostAdvantageMUSD.toLocaleString('tr-TR')}M
            </div>
            <div className="kpi-sub">
              Tarım tasarrufu: ${summary.totalAgriSavingMUSD}M • Önlenen CO₂: {summary.totalCo2Kt} kt
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(16,185,129,0.14)', color: '#34d399' }}>
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      {/* Grafik & Aylık Tablo */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <BrainCircuit size={16} color="#10b981" />
              <span>{activeProv ? activeProv.name : 'Türkiye'} — {horizonMonths} Aylık AI Tahmini ({scenario.label})</span>
            </div>
          </div>
          <div className="panel-body" style={{ height: 310 }}>
            <canvas ref={chartCanvasRef} />
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <CloudOff size={16} color="#c084fc" />
              <span>Aylık TaşHava Isıl Çıktı, Taş Kütlesi & Lityum Avantajı</span>
            </div>
          </div>
          <div className="panel-body" style={{ padding: 0, maxHeight: 330, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ay</th>
                  <th>Üretim / Tüketim</th>
                  <th>Denge</th>
                  <th>Isıl Çıktı</th>
                  <th>Taş (ton / m³)</th>
                  <th>Lityum Farkı</th>
                  <th>CO₂ (kt)</th>
                </tr>
              </thead>
              <tbody>
                {visibleMonths.map((m) => (
                  <tr key={m.ym}>
                    <td style={{ fontWeight: 700 }}>{m.label}</td>
                    <td className="mono">{m.prod_val} / {m.cons_val} {m.unit}</td>
                    <td className="mono" style={{ color: m.bal_val >= 0 ? '#34d399' : '#f87171', fontWeight: 700 }}>
                      {m.bal_val >= 0 ? `+${m.bal_val}` : m.bal_val}
                    </td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{m.thermal_output_gwh_th} GWh<sub>th</sub></td>
                    <td className="mono">{m.stone_mass_tons.toLocaleString('tr-TR')} t / {m.stone_volume_m3.toLocaleString('tr-TR')} m³</td>
                    <td className="mono" style={{ color: '#34d399' }}>${m.cost_advantage_musd}M</td>
                    <td className="mono" style={{ color: '#c084fc' }}>{m.co2_avoided_kt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Şehir Bazlı Senaryo Sıralaması */}
      <div className="panel-card" style={{ marginBottom: 18 }}>
        <div className="panel-header">
          <div className="panel-title">
            <MapPin size={16} color="#fbbf24" />
            <span>Şehir Bazlı Senaryo Etki Sıralaması — {scenario.label} ({horizonMonths} Ay)</span>
          </div>
        </div>
        <div className="panel-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>İl</th>
                <th>Bölge</th>
                <th>{horizonMonths} Aylık Net Denge (GWh)</th>
                <th>Soğuk→Sıcak Hava Çıktısı</th>
                <th>Gereken Atık Taş (ton)</th>
                <th>Önlenen CO₂ (kt)</th>
                <th>Seç</th>
              </tr>
            </thead>
            <tbody>
              {cityRankings.map((c) => (
                <tr key={c.plate}>
                  <td style={{ fontWeight: 700 }}>{c.name}</td>
                  <td style={{ color: '#94a3b8' }}>{c.region}</td>
                  <td className="mono" style={{ color: c.balanceGWh >= 0 ? '#34d399' : '#f87171', fontWeight: 700 }}>
                    {c.balanceGWh >= 0 ? `+${c.balanceGWh}` : c.balanceGWh} GWh
                  </td>
                  <td className="mono" style={{ color: '#fbbf24' }}>{c.thermalGWhTh.toLocaleString('tr-TR')} GWh<sub>th</sub></td>
                  <td className="mono">{c.stoneTons.toLocaleString('tr-TR')} t</td>
                  <td className="mono" style={{ color: '#c084fc' }}>{c.co2Kt} kt</td>
                  <td>
                    <button
                      onClick={() => onSelectPlate(c.plate)}
                      style={{
                        background: selectedPlate === c.plate ? '#f59e0b' : '#1c2a47',
                        color: selectedPlate === c.plate ? '#090e1a' : '#38bdf8',
                        border: '1px solid rgba(148,163,184,0.25)',
                        borderRadius: 6,
                        padding: '3px 9px',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {selectedPlate === c.plate ? 'Seçili' : 'İncele'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tıklanabilir Açık Kaynakça */}
      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <Database size={16} color="#38bdf8" />
            <span>Yapay Zeka Tahmin Modeli Açık Kaynak Referansları</span>
          </div>
        </div>
        <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {OPEN_DATA_SOURCES.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              style={{
                background: '#152038',
                border: '1px solid rgba(148,163,184,0.2)',
                borderRadius: 8,
                padding: '7px 11px',
                color: '#38bdf8',
                fontSize: 12,
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {s.name} <ExternalLink size={12} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
