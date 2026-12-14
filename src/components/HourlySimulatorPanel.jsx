import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { Play, Pause, Clock, Zap } from 'lucide-react';

export default function HourlySimulatorPanel({
  snapshot,
  hour,
  onHourChange,
  isPlaying,
  onTogglePlay,
}) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const hrData = snapshot.currentNationalHour;

  useEffect(() => {
    if (!canvasRef.current) return;

    const labels = snapshot.nationalHourly.map((h) => `${String(h.hour).padStart(2, '0')}:00`);
    const genData = snapshot.nationalHourly.map((h) => h.genGW);
    const demandData = snapshot.nationalHourly.map((h) => h.demandGW);
    const netDemandWithBattery = snapshot.nationalHourly.map((h) => h.requiredWithBatteryGW);
    const socData = snapshot.nationalHourly.map((h) => h.socPct);
    const ptfData = snapshot.nationalHourly.map((h) => h.ptfTL);

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Mevcut Üretim (GW)',
            data: genData,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.4,
            pointRadius: (ctx) => (ctx.dataIndex === hour ? 6 : 2),
            pointBackgroundColor: '#10b981',
            yAxisID: 'yGW',
          },
          {
            label: 'Gereken Üretim / Talep (GW)',
            data: demandData,
            borderColor: '#ef4444',
            borderDash: [5, 4],
            tension: 0.35,
            borderWidth: 2.2,
            pointRadius: (ctx) => (ctx.dataIndex === hour ? 6 : 2),
            pointBackgroundColor: '#ef4444',
            yAxisID: 'yGW',
          },
          {
            label: 'TaşKalkan Sonrası Şebeke İhtiyacı (GW)',
            data: netDemandWithBattery,
            borderColor: '#f59e0b',
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 1.5,
            yAxisID: 'yGW',
          },
          {
            label: 'Taş Pil Doluluk SoC (%)',
            data: socData,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.08)',
            fill: true,
            tension: 0.3,
            borderWidth: 2,
            pointRadius: 1.5,
            yAxisID: 'yPct',
          },
          {
            label: 'EPİAŞ PTF (₺/MWh)',
            data: ptfData,
            borderColor: '#a855f7',
            borderDash: [2, 3],
            tension: 0.3,
            borderWidth: 1.5,
            pointRadius: 0,
            hidden: true,
            yAxisID: 'yPTF',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: { color: '#cbd5e1', font: { size: 11 }, boxWidth: 12 },
          },
          tooltip: {
            backgroundColor: '#0f172a',
            borderColor: 'rgba(148,163,184,0.3)',
            borderWidth: 1,
          },
        },
        scales: {
          x: {
            ticks: { color: '#94a3b8', font: { size: 10 }, maxTicksLimit: 12 },
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
          yGW: {
            type: 'linear',
            position: 'left',
            title: { display: true, text: 'Güç (GW)', color: '#94a3b8', font: { size: 11 } },
            ticks: { color: '#94a3b8', font: { size: 10 } },
            grid: { color: 'rgba(148,163,184,0.08)' },
          },
          yPct: {
            type: 'linear',
            position: 'right',
            min: 0,
            max: 100,
            title: { display: true, text: 'Taş Pil SoC (%)', color: '#38bdf8', font: { size: 11 } },
            ticks: { color: '#38bdf8', font: { size: 10 } },
            grid: { drawOnChartArea: false },
          },
          yPTF: {
            type: 'linear',
            display: false,
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [snapshot, hour]);

  const gapGW = Number((hrData.demandGW - hrData.genGW).toFixed(2));
  const gapAfterBatteryGW = Number((hrData.requiredWithBatteryGW - hrData.genGW).toFixed(2));

  return (
    <div className="panel-card" style={{ marginTop: 12 }}>
      <div className="panel-header" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="panel-title">
          <Clock size={16} color="#f59e0b" />
          <span>Saatlik Türkiye Üretim / Gereksinim & 550°C Taş Pil Simülasyonu (00:00–23:00)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={() => onHourChange(3)}
            className="nav-tab"
            style={{ background: '#152038', border: '1px solid rgba(148,163,184,0.2)', padding: '4px 10px', fontSize: 11.5 }}
          >
            03:00 Gece Rüzgar
          </button>
          <button
            onClick={() => onHourChange(13)}
            className="nav-tab"
            style={{ background: '#152038', border: '1px solid rgba(16,185,129,0.35)', color: '#34d399', padding: '4px 10px', fontSize: 11.5 }}
          >
            13:00 Pik Güneş (Şarj)
          </button>
          <button
            onClick={() => onHourChange(19)}
            className="nav-tab"
            style={{ background: '#152038', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', padding: '4px 10px', fontSize: 11.5 }}
          >
            19:00 Akşam Puant (Deşarj)
          </button>
          <button
            onClick={onTogglePlay}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 8,
              border: 'none',
              background: isPlaying ? '#ef4444' : '#f59e0b',
              color: '#090e1a',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying ? 'Duraklat' : '24 Saat Oynat'}
          </button>
        </div>
      </div>

      <div className="panel-body">
        {/* Slider + Anlık Ulusal Sayısal Özet */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(240px, 1.3fr) repeat(5, minmax(0, 1fr))',
            gap: 10,
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <div style={{ background: '#152038', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(245,158,11,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24' }}>
                Seçili Saat: <span className="mono">{String(hour).padStart(2, '0')}:00</span>
              </span>
              <span className="badge badge-amber">{hrData.tag}</span>
            </div>
            <input
              type="range"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => onHourChange(Number(e.target.value))}
              className="range-slider"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#64748b', marginTop: 2 }}>
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">Türkiye Anlık Üretim</div>
            <div className="stat-mini-val mono" style={{ color: '#34d399' }}>{hrData.genGW} GW</div>
            <div style={{ fontSize: 10.5, color: '#64748b' }}>
              ☀️ {hrData.solarGW} • 💨 {hrData.windGW} • 💧 {hrData.hydroGW} GW
            </div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">Gereken Üretim (Talep)</div>
            <div className="stat-mini-val mono" style={{ color: '#fbbf24' }}>{hrData.demandGW} GW</div>
            <div style={{ fontSize: 10.5, color: '#64748b' }}>
              Ham Denge: {gapGW > 0 ? `-${gapGW} GW Açık` : `+${Math.abs(gapGW)} GW Fazla`}
            </div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">TaşKalkan Sonrası İhtiyaç</div>
            <div className="stat-mini-val mono" style={{ color: gapAfterBatteryGW > 0 ? '#f87171' : '#34d399' }}>
              {hrData.requiredWithBatteryGW} GW
            </div>
            <div style={{ fontSize: 10.5, color: '#94a3b8' }}>
              {hrData.chargeGW > 0
                ? `⚡ Şarj: ${hrData.chargeGW} GW`
                : hrData.dischargeThGW > 0
                ? `🔥 Deşarj: ${hrData.dischargeThGW} GWth`
                : 'Beklemede'}
            </div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">Taş Pil Doluluk (SoC)</div>
            <div className="stat-mini-val mono" style={{ color: '#38bdf8' }}>%{hrData.socPct}</div>
            <div style={{ fontSize: 10.5, color: '#64748b' }}>500–600°C Bazalt Yatak</div>
          </div>

          <div className="stat-mini">
            <div className="stat-mini-label">EPİAŞ PTF Tarife</div>
            <div className="stat-mini-val mono" style={{ color: '#c084fc' }}>{hrData.ptfTL.toLocaleString('tr-TR')} ₺</div>
            <div style={{ fontSize: 10.5, color: '#64748b' }}>
              {hrData.ptfTL < 1800 ? 'Ucuz • Şarj Penceresi' : hrData.ptfTL > 2800 ? 'Pahalı • Arbitraj Deşarjı' : 'Orta Tarife'}
            </div>
          </div>
        </div>

        <div style={{ height: 225 }}>
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
}
