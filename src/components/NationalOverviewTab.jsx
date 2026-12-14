import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { ExternalLink, Database, TrendingUp, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import { HOURLY_PROFILE_TR, NATIONAL_REFERENCE, OPEN_DATA_SOURCES } from '../data/turkeyEnergyData';

export default function NationalOverviewTab({ snapshot, hour, onJumpToMapProvince }) {
  const mixCanvasRef = useRef(null);
  const mixChartRef = useRef(null);
  const annualCanvasRef = useRef(null);
  const annualChartRef = useRef(null);
  const yatCanvasRef = useRef(null);
  const yatChartRef = useRef(null);

  useEffect(() => {
    if (mixCanvasRef.current) {
      if (mixChartRef.current) mixChartRef.current.destroy();
      const sources = NATIONAL_REFERENCE.janSep2026.sources;
      mixChartRef.current = new Chart(mixCanvasRef.current, {
        type: 'doughnut',
        data: {
          labels: sources.map((s) => `${s.name} (${s.twh} TWh • %${s.sharePct})`),
          datasets: [
            {
              data: sources.map((s) => s.twh),
              backgroundColor: sources.map((s) => s.color),
              borderColor: '#10182a',
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'right', labels: { color: '#cbd5e1', font: { size: 11.5 }, padding: 10 } } },
        },
      });
    }

    if (annualCanvasRef.current) {
      if (annualChartRef.current) annualChartRef.current.destroy();
      annualChartRef.current = new Chart(annualCanvasRef.current, {
        type: 'bar',
        data: {
          labels: ['2025 Tam Yıl', '2026 Ocak–Eylül'],
          datasets: [
            { label: 'Toplam Üretim (TWh)', data: [NATIONAL_REFERENCE.year2025.generationTWh, NATIONAL_REFERENCE.janSep2026.generationTWh], backgroundColor: '#10b981', borderRadius: 6 },
            { label: 'Toplam Tüketim (TWh)', data: [NATIONAL_REFERENCE.year2025.consumptionTWh, NATIONAL_REFERENCE.janSep2026.consumptionTWh], backgroundColor: '#f59e0b', borderRadius: 6 },
            { label: 'Yenilenebilir Üretim (TWh)', data: [198.0, NATIONAL_REFERENCE.janSep2026.renewableTWh], backgroundColor: '#06b6d4', borderRadius: 6 },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11.5 } } } },
          scales: {
            x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.08)' } },
            y: { title: { display: true, text: 'Enerji (TWh)', color: '#94a3b8' }, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.08)' } },
          },
        },
      });
    }

    if (yatCanvasRef.current) {
      if (yatChartRef.current) yatChartRef.current.destroy();
      yatChartRef.current = new Chart(yatCanvasRef.current, {
        type: 'bar',
        data: {
          labels: HOURLY_PROFILE_TR.map((h) => `${String(h.hour).padStart(2, '0')}:00`),
          datasets: [
            {
              type: 'bar',
              label: 'EPİAŞ YAT Fazla Üretim / Kısıt (MWh)',
              data: HOURLY_PROFILE_TR.map((h) => h.yatMWh),
              backgroundColor: 'rgba(16, 185, 129, 0.72)',
              borderRadius: 4,
              yAxisID: 'yYAT',
            },
            {
              type: 'line',
              label: 'PTF Fiyatı (₺/MWh)',
              data: HOURLY_PROFILE_TR.map((h) => h.ptfTL),
              borderColor: '#f59e0b',
              tension: 0.35,
              borderWidth: 2.2,
              yAxisID: 'yPTF',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11.5 } } } },
          scales: {
            x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.08)' } },
            yYAT: { type: 'linear', position: 'left', title: { display: true, text: 'YAT (MWh)', color: '#34d399' }, ticks: { color: '#34d399' }, grid: { color: 'rgba(148,163,184,0.08)' } },
            yPTF: { type: 'linear', position: 'right', title: { display: true, text: 'PTF (₺/MWh)', color: '#fbbf24' }, ticks: { color: '#fbbf24' }, grid: { drawOnChartArea: false } },
          },
        },
      });
    }

    return () => {
      if (mixChartRef.current) mixChartRef.current.destroy();
      if (annualChartRef.current) annualChartRef.current.destroy();
      if (yatChartRef.current) yatChartRef.current.destroy();
    };
  }, []);

  const sortedByBalance = snapshot.provinceSims
    .map((s) => ({
      plate: s.province.plate,
      name: s.province.name,
      genMW: s.hours[hour].totalGenMW,
      demandMW: s.hours[hour].demandMW,
      rawBalanceMW: s.hours[hour].rawBalanceMW,
      withBatteryMW: s.hours[hour].netBalanceWithBatteryMW,
      batteryCapMWhTh: s.batteryCapMWhTh,
    }))
    .sort((a, b) => a.rawBalanceMW - b.rawBalanceMW);

  const topDeficit = sortedByBalance.slice(0, 6);
  const topSurplus = sortedByBalance.slice(-6).reverse();

  return (
    <div className="tab-page">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, marginBottom: 16 }}>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">2025 Tam Yıl Üretim / Tüketim</div>
            <div className="kpi-value mono" style={{ color: '#34d399' }}>366,9 / 364,8 TWh</div>
            <div className="kpi-sub">TEİAŞ & ETKB Kesinleşmiş Referans</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">2026 Oca–Eyl Üretim / Tüketim</div>
            <div className="kpi-value mono" style={{ color: '#38bdf8' }}>260,4 / 257,6 TWh</div>
            <div className="kpi-sub">9 Aylık Ulusal Toplam</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">2026 Yenilenebilir Payı & SHURA 2035</div>
            <div className="kpi-value mono" style={{ color: '#10b981' }}>%58,7 (152,8 TWh)</div>
            <div className="kpi-sub">2035 simülasyon sonucu: tek fiyat ~6,2 TWh | bölgesel 0,9 | düğüm 0,2 TWh</div>
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">2026 En Yüksek Ani Puant</div>
            <div className="kpi-value mono" style={{ color: '#f87171' }}>60,2 GW</div>
            <div className="kpi-sub">Akşam Puantı Isı İkame Hedefi</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <TrendingUp size={16} color="#06b6d4" />
              <span>2026 Ocak–Eylül Kaynak Bazlı Elektrik Üretimi (260,4 TWh)</span>
            </div>
          </div>
          <div className="panel-body" style={{ height: 270 }}>
            <canvas ref={mixCanvasRef} />
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <Zap size={16} color="#10b981" />
              <span>EPİAŞ YAT (Fazla Üretim) & Ucuz Saat PTF Şarj Penceresi</span>
            </div>
          </div>
          <div className="panel-body" style={{ height: 270 }}>
            <canvas ref={yatCanvasRef} />
          </div>
        </div>
      </div>

      <div className="panel-card" style={{ marginBottom: 18 }}>
        <div className="panel-header">
          <div className="panel-title">
            <TrendingUp size={16} color="#10b981" />
            <span>2025 vs 2026 Ocak–Eylül Üretim, Tüketim ve Yenilenebilir Dengesi</span>
          </div>
        </div>
        <div className="panel-body" style={{ height: 230 }}>
          <canvas ref={annualCanvasRef} />
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="panel-card">
          <div className="panel-header">
            <div className="panel-title">
              <AlertTriangle size={16} color="#ef4444" />
              <span>Saat {String(hour).padStart(2, '0')}:00 En Yüksek Üretim Açığı Olan İller</span>
            </div>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>İl</th>
                  <th>Üretim</th>
                  <th>Gereken</th>
                  <th>Ham Açık</th>
                  <th>TaşKalkan Sonrası</th>
                  <th>Harita</th>
                </tr>
              </thead>
              <tbody>
                {topDeficit.map((r) => (
                  <tr key={r.plate}>
                    <td style={{ fontWeight: 700 }}>{r.name}</td>
                    <td className="mono">{Math.round(r.genMW).toLocaleString('tr-TR')}</td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{Math.round(r.demandMW).toLocaleString('tr-TR')}</td>
                    <td className="mono" style={{ color: '#f87171', fontWeight: 700 }}>{Math.round(r.rawBalanceMW)} MW</td>
                    <td className="mono" style={{ color: r.withBatteryMW >= 0 ? '#34d399' : '#fb923c' }}>
                      {r.withBatteryMW >= 0 ? '+' : ''}{Math.round(r.withBatteryMW)} MW
                    </td>
                    <td>
                      <button onClick={() => onJumpToMapProvince(r.plate)} style={{ background: '#1c2a47', border: '1px solid rgba(148,163,184,0.25)', color: '#38bdf8', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer' }}>
                        Göster
                      </button>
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
              <CheckCircle2 size={16} color="#10b981" />
              <span>Saat {String(hour).padStart(2, '0')}:00 En Yüksek Üretim Fazlası Veren İller</span>
            </div>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>İl</th>
                  <th>Üretim</th>
                  <th>Talep</th>
                  <th>Fazla Güç</th>
                  <th>Taş Pil</th>
                  <th>Harita</th>
                </tr>
              </thead>
              <tbody>
                {topSurplus.map((r) => (
                  <tr key={r.plate}>
                    <td style={{ fontWeight: 700 }}>{r.name}</td>
                    <td className="mono" style={{ color: '#34d399' }}>{Math.round(r.genMW).toLocaleString('tr-TR')}</td>
                    <td className="mono">{Math.round(r.demandMW).toLocaleString('tr-TR')}</td>
                    <td className="mono" style={{ color: '#34d399', fontWeight: 700 }}>+{Math.round(r.rawBalanceMW)} MW</td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{r.batteryCapMWhTh.toLocaleString('tr-TR')} MWh<sub>th</sub></td>
                    <td>
                      <button onClick={() => onJumpToMapProvince(r.plate)} style={{ background: '#1c2a47', border: '1px solid rgba(148,163,184,0.25)', color: '#38bdf8', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer' }}>
                        Göster
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <div className="panel-title">
            <Database size={16} color="#a855f7" />
            <span>Entegre Açık Veri Kaynakları & Raporlar (EPİAŞ, SHURA, Hugging Face, TEİAŞ, İBB, Kaggle)</span>
          </div>
        </div>
        <div className="panel-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            {OPEN_DATA_SOURCES.map((src) => (
              <div key={src.id} style={{ background: '#152038', border: '1px solid rgba(148,163,184,0.16)', borderRadius: 10, padding: '12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>{src.name}</span>
                    <span className="badge badge-green">{src.status}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 5 }}>{src.scope}</div>
                </div>
                <a href={src.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#38bdf8', fontSize: 11.5, fontWeight: 600, textDecoration: 'none' }}>
                  Kaynağa Git <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
