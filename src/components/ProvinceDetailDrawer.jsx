import React from 'react';
import { MapPin, Flame, CloudOff, Factory, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PROVINCES_DATA } from '../data/turkeyEnergyData';
import { computeDistrictEstimate } from '../engine/thermalBatteryEngine';

export default function ProvinceDetailDrawer({
  snapshot,
  selectedPlate,
  onSelectPlate,
  modeKey,
  materialKey,
  showAfterBattery,
}) {
  const entry = snapshot.byPlate[selectedPlate] || snapshot.byPlate[34];
  const { sim, currentHour } = entry;
  const prov = sim.province;

  const activeBalance = showAfterBattery
    ? currentHour.netBalanceWithBatteryMW
    : currentHour.rawBalanceMW;

  const isSurplus = activeBalance >= 0;

  return (
    <div className="panel-card drawer-col" style={{ maxHeight: '680px' }}>
      <div className="panel-header">
        <div className="panel-title">
          <MapPin size={16} color="#10b981" />
          <span>İl & Semt Karar Kartı</span>
        </div>
        <select
          value={prov.plate}
          onChange={(e) => onSelectPlate(Number(e.target.value))}
          style={{
            background: '#090e1a',
            color: '#f1f5f9',
            border: '1px solid rgba(148,163,184,0.3)',
            borderRadius: 8,
            padding: '4px 8px',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {PROVINCES_DATA.slice()
            .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
            .map((p) => (
              <option key={p.plate} value={p.plate}>
                {p.name} ({p.plate})
              </option>
            ))}
        </select>
      </div>

      <div className="panel-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              {prov.name} <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>• {prov.region}</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#fbbf24', fontWeight: 700, marginTop: 2 }}>
              ⭐ Taş Pili Kurulum Skoru: {prov.suitability.suitabilityScore}/100 (Kısıt: {prov.suitability.curtailmentScore} • Isı: {prov.suitability.agriHeatScore})
            </div>
          </div>
          <span className={`badge ${isSurplus ? 'badge-green' : 'badge-red'}`}>
            {isSurplus ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {activeBalance >= 0 ? '+' : ''}
            {Math.round(activeBalance)} MW
          </span>
        </div>

        <div style={{ fontSize: 11.5, color: '#cbd5e1', background: '#152038', padding: '8px 10px', borderRadius: 9, border: '1px solid rgba(148,163,184,0.16)', marginBottom: 10 }}>
          <b style={{ color: '#34d399' }}>Neden Burası?</b> {prov.suitability.whyHere}
        </div>

        <div className="stat-grid-2" style={{ marginBottom: 10 }}>
          <div className="stat-mini">
            <div className="stat-mini-label">Mevcut Saatlik Üretim</div>
            <div className="stat-mini-val mono" style={{ color: '#38bdf8' }}>
              {Math.round(currentHour.totalGenMW).toLocaleString('tr-TR')} MW
            </div>
            <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>
              ☀️ {Math.round(currentHour.solarMW)} • 💨 {Math.round(currentHour.windMW)} • 💧 {Math.round(currentHour.hydroMW)} MW
            </div>
          </div>
          <div className="stat-mini">
            <div className="stat-mini-label">Gereken Üretim (Talep)</div>
            <div className="stat-mini-val mono" style={{ color: '#fbbf24' }}>
              {Math.round(currentHour.demandMW).toLocaleString('tr-TR')} MW
            </div>
            <div style={{ fontSize: 10.5, color: isSurplus ? '#34d399' : '#f87171', marginTop: 2 }}>
              {isSurplus
                ? `${Math.round(activeBalance)} MW İhraç/Şarj Fazlası`
                : `${Math.round(Math.abs(activeBalance))} MW İlave Güç Gerekli`}
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245, 158, 11, 0.28)',
            borderRadius: 11,
            padding: '10px 12px',
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Flame size={14} /> TaşKalkan 550°C Batarya Boyutu
            </span>
            <span className="badge badge-cyan">SoC %{currentHour.socPct}</span>
          </div>

          <div className="stat-grid-2" style={{ gap: 6, fontSize: 12 }}>
            <div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Gereken Pil Kapasitesi</div>
              <div className="mono" style={{ fontWeight: 700, color: '#f8fafc' }}>
                {sim.batteryCapMWhTh.toLocaleString('tr-TR')} MWh<sub>th</sub>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Atık Taş Miktarı</div>
              <div className="mono" style={{ fontWeight: 700, color: '#f8fafc' }}>
                {sim.requiredStoneTons.toLocaleString('tr-TR')} ton
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Silo Hacmi</div>
              <div className="mono" style={{ fontWeight: 600, color: '#cbd5e1' }}>
                {sim.requiredVolumeM3.toLocaleString('tr-TR')} m³
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#94a3b8' }}>Yakın Ocak Kaynağı</div>
              <div style={{ fontWeight: 600, color: '#c084fc', fontSize: 11 }}>
                {prov.rockQuarry.rockType} ({prov.rockQuarry.distanceKm} km)
              </div>
            </div>
          </div>
        </div>

        {/* COP31 Karbon & Yakıt İkamesi Etkisi */}
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            borderRadius: 11,
            padding: '10px 12px',
            marginBottom: 12,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
            <CloudOff size={14} /> COP31 Karbon & Yakıt İkamesi Etkisi
          </div>
          <div style={{ fontSize: 11.5, color: '#cbd5e1', marginBottom: 6 }}>
            Odak Yük: <b>{prov.thermalLoadProfile.focusSector}</b> • Proses Sıcaklığı:{' '}
            <b className="mono">{prov.thermalLoadProfile.processTempC} °C</b>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, textAlign: 'center' }}>
            <div style={{ background: '#0b1324', padding: '6px 4px', borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: '#94a3b8' }}>Önlenen CO₂</div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>
                {sim.dailyCO2AvoidedTons} t/g
              </div>
            </div>
            <div style={{ background: '#0b1324', padding: '6px 4px', borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: '#94a3b8' }}>İkame Doğalgaz</div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#38bdf8' }}>
                {(sim.dailyGasDisplacedM3 / 1000).toFixed(1)}k m³
              </div>
            </div>
            <div style={{ background: '#0b1324', padding: '6px 4px', borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: '#94a3b8' }}>Günlük Tasarruf</div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: '#fde047' }}>
                {(sim.dailySavingsTL / 1000).toFixed(0)}k ₺
              </div>
            </div>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Factory size={14} color="#38bdf8" />
            <span>İlçe / Semt İhtiyaç Ölçeklemesi</span>
          </div>
          <div style={{ fontSize: 10.5, color: '#94a3b8', marginBottom: 8 }}>
            Formül: <code style={{ color: '#fbbf24' }}>(Hane × Ort. Tüketim) + (Sanayi/Ticaret/Altyapı)</code>
          </div>

          {prov.districts.map((dist, idx) => {
            const est = computeDistrictEstimate(
              {
                households: dist.households,
                avgHHC_kWhYear: dist.avgHHC,
                industryCommercialRatio: dist.indShare,
                infraRatio: dist.infraShare,
              },
              materialKey,
              modeKey
            );
            return (
              <div
                key={idx}
                style={{
                  background: '#152038',
                  border: '1px solid rgba(148,163,184,0.14)',
                  borderRadius: 9,
                  padding: '8px 10px',
                  marginBottom: 7,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9' }}>{dist.name}</span>
                  <span className="badge badge-amber">{dist.tag}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  <span>Hane: {dist.households.toLocaleString('tr-TR')}</span>
                  <span>Pik İhtiyaç: <b className="mono" style={{ color: '#f8fafc' }}>{est.peakNeedMW} MW</b></span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#34d399', marginTop: 3 }}>
                  <span>Taş Pil: <b className="mono">{est.targetBatteryMWhTh} MWh<sub>th</sub></b></span>
                  <span>Atık Taş: <b className="mono">{est.stoneTons.toLocaleString('tr-TR')} ton</b></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
