import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { Calculator, Layers, Flame, CheckCircle, BatteryWarning, Wind } from 'lucide-react';
import { LITHIUM_COMPARISON, OPERATION_MODES, STORAGE_MATERIALS } from '../data/turkeyEnergyData';
import { computeDistrictEstimate, computeLithiumVsStone } from '../engine/thermalBatteryEngine';

export default function EngineeringLabTab({ modeKey, onModeChange, materialKey, onMaterialChange }) {
  const [targetKWhTh, setTargetKWhTh] = useState(5000);
  const [households, setHouseholds] = useState(120000);
  const [avgHHC, setAvgHHC] = useState(2950);
  const [indPct, setIndPct] = useState(75);
  const [infraPct, setInfraPct] = useState(25);

  const barCanvasRef = useRef(null);
  const barChartRef = useRef(null);

  const basalt = STORAGE_MATERIALS.basalt;
  const silica = STORAGE_MATERIALS.silica;
  const lithComp = computeLithiumVsStone(targetKWhTh, materialKey);

  const basaltVolM3 = Math.round(targetKWhTh / basalt.volumetricCapKWhM3);
  const basaltTons = Math.round((basaltVolM3 * basalt.densityKgM3) / 1000);
  const silicaVolM3 = Math.round(targetKWhTh / silica.volumetricCapKWhM3);
  const silicaTons = Math.round((silicaVolM3 * silica.densityKgM3) / 1000);

  const districtCalc = computeDistrictEstimate(
    {
      households,
      avgHHC_kWhYear: avgHHC,
      industryCommercialRatio: indPct / 100,
      infraRatio: infraPct / 100,
    },
    materialKey,
    modeKey
  );

  useEffect(() => {
    if (!barCanvasRef.current) return;
    if (barChartRef.current) barChartRef.current.destroy();

    barChartRef.current = new Chart(barCanvasRef.current, {
      type: 'bar',
      data: {
        labels: ['İlk Kurulum Maliyeti ($)', '30 Yıllık Toplam Yatırım ($)'],
        datasets: [
          {
            label: 'Taş Pili (~25 $/kWh-termal • 25–40 yıl)',
            data: [lithComp.stoneCapexUSD, lithComp.stoneCapexUSD],
            backgroundColor: '#10b981',
            borderRadius: 7,
          },
          {
            label: 'Lityum-İyon Pil (~115 $/kWh • ~10 yıl)',
            data: [lithComp.lithiumCapexUSD, lithComp.lithium30YrUSD],
            backgroundColor: '#ef4444',
            borderRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11.5 } } } },
        scales: {
          x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.08)' } },
          y: {
            title: { display: true, text: 'Maliyet ($)', color: '#94a3b8' },
            ticks: { color: '#94a3b8' },
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
        },
      },
    });

    return () => {
      if (barChartRef.current) barChartRef.current.destroy();
    };
  }, [lithComp]);

  return (
    <div className="tab-page">
      {/* Tek Yöntem Akış Şeması: Soğuk Hava -> 500-600°C Taş -> 100-300°C Sıcak Hava */}
      <div
        className="panel-card"
        style={{
          marginBottom: 16,
          background: 'linear-gradient(90deg, rgba(14,165,233,0.12), rgba(245,158,11,0.12), rgba(16,185,129,0.12))',
          borderColor: 'rgba(245,158,11,0.35)',
        }}
      >
        <div className="panel-body" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Wind size={22} color="#38bdf8" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#f8fafc' }}>
                Tek Yöntemli Isıtma Çevrimi: ❄️ Soğuk Hava → 🪨 Atık Taş (500–600°C) → 🔥 Sıcak Hava (100–300°C)
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
                Türbin/elektrik geri dönüşümü veya buhar çevrimi yok — doğrudan ısıtmada <b>%90–99 geri kazanım</b>, günlük <b>~%5</b> bekleme kaybı, kurutmada <b>%50’ye kadar maliyet tasarrufu</b> ve <b>%70’e kadar CO₂ azaltımı</b>.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {Object.values(OPERATION_MODES).map((m) => (
              <button
                key={m.id}
                onClick={() => onModeChange(m.id)}
                className={`toggle-pill ${modeKey === m.id ? 'active' : ''}`}
                style={{ marginBottom: 0, fontWeight: 700 }}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bölüm 1: Lityum-İyon vs Taş Pili Karşılaştırması + Bar Grafik */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Flame size={16} color="#10b981" />
              <span>Taş Pili vs. Lityum-İyon Pil Karşılaştırması</span>
            </div>
            <span className="badge badge-green">8–10x Daha Ucuz Isı</span>
          </div>
          <div className="panel-body">
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                <span>Hedef Depolama Kapasitesi</span>
                <b className="mono" style={{ color: '#fbbf24' }}>{targetKWhTh.toLocaleString('tr-TR')} kWh<sub>th</sub></b>
              </div>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={targetKWhTh}
                onChange={(e) => setTargetKWhTh(Number(e.target.value))}
                className="range-slider"
              />
            </div>

            <div className="grid-2" style={{ gap: 10, marginBottom: 12 }}>
              <div className="stat-mini" style={{ borderColor: 'rgba(16,185,129,0.4)' }}>
                <div className="stat-mini-label">Taş Pili (~25 $/kWh-termal)</div>
                <div className="stat-mini-val mono" style={{ color: '#34d399', fontSize: 18 }}>
                  ${lithComp.stoneCapexUSD.toLocaleString('tr-TR')}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  {lithComp.volumeM3} m³ • {lithComp.stoneTons} ton taş • Geri dönüş: <b>{lithComp.paybackYears} yıl</b>
                </div>
              </div>
              <div className="stat-mini" style={{ borderColor: 'rgba(239,68,68,0.4)' }}>
                <div className="stat-mini-label">Lityum-İyon (~115 $/kWh)</div>
                <div className="stat-mini-val mono" style={{ color: '#f87171', fontSize: 18 }}>
                  ${lithComp.lithiumCapexUSD.toLocaleString('tr-TR')}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  İlk yatırımda <b>{lithComp.costRatio}x</b> pahalı • 30 yılda 3x değişim
                </div>
              </div>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Özellik</th>
                  <th style={{ color: '#34d399' }}>🪨 Taş Pili</th>
                  <th style={{ color: '#f87171' }}>🔋 Lityum-İyon</th>
                </tr>
              </thead>
              <tbody>
                {LITHIUM_COMPARISON.map((row) => (
                  <tr key={row.feature}>
                    <td style={{ fontWeight: 700 }}>{row.feature}</td>
                    <td style={{ color: '#d1fae5', fontSize: 12 }}>{row.stone}</td>
                    <td style={{ color: '#cbd5e1', fontSize: 12 }}>
                      <BatteryWarning size={12} color="#ef4444" style={{ marginRight: 4, verticalAlign: 'middle' }} />
                      {row.lithium}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Flame size={16} color="#fbbf24" />
              <span>Maliyet Karşılaştırma Grafiği & Günlük Kayıp Özeti</span>
            </div>
          </div>
          <div className="panel-body">
            <div style={{ height: 260, marginBottom: 12 }}>
              <canvas ref={barCanvasRef} />
            </div>
            <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              <div className="stat-mini">
                <div className="stat-mini-label">Geri Kazanılan Isı (%95)</div>
                <div className="stat-mini-val mono" style={{ color: '#34d399' }}>{lithComp.deliveredHeatKWh.toLocaleString('tr-TR')} kWh</div>
              </div>
              <div className="stat-mini">
                <div className="stat-mini-label">Günlük Bekleme Kaybı (~%5)</div>
                <div className="stat-mini-val mono" style={{ color: '#fbbf24' }}>{lithComp.dailyStandbyLossKWh.toLocaleString('tr-TR')} kWh</div>
              </div>
              <div className="stat-mini">
                <div className="stat-mini-label">Yıllık Yakıt Tasarrufu</div>
                <div className="stat-mini-val mono" style={{ color: '#38bdf8' }}>${lithComp.annualSavingUSD.toLocaleString('tr-TR')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bölüm 2: Depolama Malzemesi Karşılaştırması + Semt/İlçe Ölçekleme */}
      <div className="grid-2">
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Layers size={16} color="#f59e0b" />
              <span>Depolama Ortamı: Atık Bazalt/Sabuntaşı vs. Silis Kumu</span>
            </div>
          </div>
          <div className="panel-body">
            <div className="grid-2" style={{ gap: 12 }}>
              {[basalt, silica].map((mat) => {
                const isSelected = materialKey === mat.id;
                const isRec = mat.id === 'basalt';
                return (
                  <div
                    key={mat.id}
                    onClick={() => onMaterialChange(mat.id)}
                    style={{
                      background: isSelected ? 'rgba(245, 158, 11, 0.1)' : '#152038',
                      border: `1.5px solid ${isSelected ? '#f59e0b' : 'rgba(148,163,184,0.18)'}`,
                      borderRadius: 12,
                      padding: 13,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5, color: '#f8fafc' }}>{mat.name}</div>
                      {isRec && <span className="badge badge-green">Önerilen</span>}
                    </div>
                    <div style={{ fontSize: 11.5, lineHeight: 1.75, color: '#cbd5e1', marginTop: 8 }}>
                      <div>Yoğunluk: <b className="mono">{mat.densityKgM3.toLocaleString('tr-TR')} kg/m³</b></div>
                      <div>Hacimsel Kapasite: <b className="mono" style={{ color: '#fbbf24' }}>{mat.volumetricCapKWhM3} kWh<sub>th</sub>/m³</b></div>
                      <div>Tane Boyutu: <b className="mono">{mat.grainSizeMm}</b> • Sıcaklık: <b className="mono">{mat.operatingTempC}</b></div>
                      <div>Günlük Kayıp: <b className="mono">~%{mat.dailyHeatLossPct}</b> • Ömür: <b className="mono">{mat.lifespanYears}</b></div>
                    </div>
                    {isSelected && (
                      <div style={{ marginTop: 8, fontSize: 11.5, color: '#34d399', display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                        <CheckCircle size={13} /> Aktif Malzeme ({mat.id === 'basalt' ? `${basaltVolM3} m³ / ${basaltTons} t` : `${silicaVolM3} m³ / ${silicaTons} t`})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Calculator size={16} color="#38bdf8" />
              <span>Semt / İlçe Enerji & Taş Pil Ölçekleme Hesaplayıcısı</span>
            </div>
          </div>
          <div className="panel-body">
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 10 }}>
              Formül: <code style={{ color: '#38bdf8' }}>Semt İhtiyacı = (Hane × Ort. Tüketim) + (Sanayi/Ticaret/Tarım Payı)</code>
            </div>
            <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span>Hane Sayısı</span>
                  <b className="mono">{households.toLocaleString('tr-TR')} hane</b>
                </div>
                <input type="range" min={5000} max={500000} step={5000} value={households} onChange={(e) => setHouseholds(Number(e.target.value))} className="range-slider" />
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span>Ort. Hane Tüketimi</span>
                    <b className="mono">{avgHHC} kWh/yıl</b>
                  </div>
                  <input type="range" min={1800} max={4500} step={50} value={avgHHC} onChange={(e) => setAvgHHC(Number(e.target.value))} className="range-slider" />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span>Sanayi + Tarım/Ticaret</span>
                    <b className="mono">%{indPct + infraPct}</b>
                  </div>
                  <input type="range" min={20} max={250} step={10} value={indPct + infraPct} onChange={(e) => { const v = Number(e.target.value); setIndPct(Math.round(v * 0.75)); setInfraPct(Math.round(v * 0.25)); }} className="range-slider" />
                </div>
              </div>
            </div>

            <div className="stat-grid-2" style={{ gap: 8 }}>
              <div className="stat-mini">
                <div className="stat-mini-label">Toplam Semt İhtiyacı</div>
                <div className="stat-mini-val mono" style={{ color: '#fbbf24' }}>{districtCalc.totalMWhYear.toLocaleString('tr-TR')} MWh/yıl</div>
                <div style={{ fontSize: 10.5, color: '#64748b' }}>Pik Güç: {districtCalc.peakNeedMW} MW</div>
              </div>
              <div className="stat-mini">
                <div className="stat-mini-label">Gereken Taş Pil & Atık Taş</div>
                <div className="stat-mini-val mono" style={{ color: '#34d399' }}>
                  {districtCalc.targetBatteryMWhTh} MWh<sub>th</sub> ({districtCalc.stoneTons.toLocaleString('tr-TR')} t)
                </div>
                <div style={{ fontSize: 10.5, color: '#64748b' }}>
                  Yıllık {districtCalc.annualCo2AvoidedTons.toLocaleString('tr-TR')} t CO₂ azaltımı
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
