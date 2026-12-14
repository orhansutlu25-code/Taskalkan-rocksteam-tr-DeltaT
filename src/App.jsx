import React, { useEffect, useMemo, useState } from 'react';
import {
  Map,
  BarChart3,
  Flame,
  Zap,
  Mountain,
  CloudOff,
  Layers,
  SlidersHorizontal,
  BrainCircuit,
} from 'lucide-react';
import { OPERATION_MODES, STORAGE_MATERIALS, TOP_5_SUITABLE_PROVINCES } from './data/turkeyEnergyData';
import { computeNationalSnapshot } from './engine/thermalBatteryEngine';
import TurkeyEnergyMap from './components/TurkeyEnergyMap';
import HourlySimulatorPanel from './components/HourlySimulatorPanel';
import ProvinceDetailDrawer from './components/ProvinceDetailDrawer';
import NationalOverviewTab from './components/NationalOverviewTab';
import EngineeringLabTab from './components/EngineeringLabTab';
import AiForecastTab from './components/AiForecastTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('map'); // 'map' | 'engineering' | 'overview' | 'ai'
  const [geoJson, setGeoJson] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [scenarioKey, setScenarioKey] = useState('trend');
  const [horizonMonths, setHorizonMonths] = useState(3);

  const [hour, setHour] = useState(19);
  const [isPlaying, setIsPlaying] = useState(false);
  const [modeKey, setModeKey] = useState('agro_drying');
  const [materialKey, setMaterialKey] = useState('basalt');
  const [adoptionPct, setAdoptionPct] = useState(100);
  const [selectedPlate, setSelectedPlate] = useState(42); // Konya (En yüksek skor)

  const [mapLayerMode, setMapLayerMode] = useState('suitability'); // 'suitability' | 'balance'
  const [showChoropleth, setShowChoropleth] = useState(true);
  const [showAfterBattery, setShowAfterBattery] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [showTop5Stars, setShowTop5Stars] = useState(true);
  const [pinCategories, setPinCategories] = useState({
    renewable: true,
    industry: true,
    quarry: true,
  });

  useEffect(() => {
    if (window.__AI_FORECAST_DATA__) {
      setForecastData(window.__AI_FORECAST_DATA__);
    } else {
      fetch('/data/ai_forecast.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setForecastData(d))
        .catch(() => {});
    }
    if (window.__TR_CITIES_GEOJSON__) {
      setGeoJson(window.__TR_CITIES_GEOJSON__);
      return;
    }
    fetch('/data/tr-cities.json')
      .then((res) => {
        if (!res.ok) throw new Error('GeoJSON yüklenemedi');
        return res.json();
      })
      .then((data) => setGeoJson(data))
      .catch((err) => setGeoError(err.message));
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setHour((prev) => (prev + 1) % 24);
    }, 1100);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const snapshot = useMemo(
    () => computeNationalSnapshot(hour, modeKey, materialKey, adoptionPct),
    [hour, modeKey, materialKey, adoptionPct]
  );

  const togglePinCat = (cat) => {
    setPinCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleJumpToProvince = (plate) => {
    setSelectedPlate(plate);
    setActiveTab('map');
  };

  return (
    <div className="app-shell">
      {/* Sadeleştirilmiş Üst Başlık & 3 Net Sekme */}
      <header className="top-nav">
        <div className="brand-block">
          <div className="brand-logo">🪨</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em' }}>
                TaşKalkan <span style={{ color: '#fbbf24' }}>(RockSteam-TR)</span>
              </span>
              <span className="badge badge-green">COP31 • Soğuk Hava → 550°C Taş → Sıcak Hava</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginTop: 2 }}>
              Atıl Temiz Enerji • Atık Bazalt/Sabuntaşı Termal Batarya • Kurutmada %50 Tasarruf & %70 CO₂ Azaltımı
            </div>
          </div>
        </div>

        <nav className="nav-tabs">
          <button className={`nav-tab ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            <Map size={15} /> Harita & Kurulum Önerisi
          </button>
          <button
            className={`nav-tab ${activeTab === 'engineering' ? 'active' : ''}`}
            onClick={() => setActiveTab('engineering')}
          >
            <Flame size={15} /> Soğuk→Sıcak Hava Isıtma & Lityum Karşılaştırması
          </button>
          <button
            className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={15} /> Mevcut Tasarruf & Türkiye Veri Grafikleri
          </button>
          <button
            className={`nav-tab ${activeTab === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai')}
          >
            <BrainCircuit size={15} /> Yapay Zeka Tahmin & Senaryolar
          </button>
        </nav>
      </header>

      {/* Korunan COP31 Canlı Etki Sayaçları */}
      <section className="kpi-strip">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Kurtarılan Atıl Temiz Enerji</div>
            <div className="kpi-value mono" style={{ color: '#38bdf8' }}>
              {(snapshot.totals.rescuedKWhDaily / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} MWh/gün
            </div>
            <div className="kpi-sub">
              {snapshot.totals.rescuedKWhDaily.toLocaleString('tr-TR')} kWh/gün • {snapshot.totals.batteryCapMWhTh.toLocaleString('tr-TR')} MWh<sub>th</sub> kurulu pil
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(56, 189, 248, 0.14)', color: '#38bdf8' }}>
            <Zap size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Geri Dönüştürülen Atık Taş</div>
            <div className="kpi-value mono" style={{ color: '#fbbf24' }}>
              {snapshot.totals.stoneTonsTotal.toLocaleString('tr-TR')} ton
            </div>
            <div className="kpi-sub">
              {STORAGE_MATERIALS[materialKey].id === 'basalt'
                ? 'Atık Bazalt/Sabuntaşı (2–3 mm) • Lityumsuz'
                : 'Silis Kumu Karşılaştırma Modu'}
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#fbbf24' }}>
            <Mountain size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Tarife Arbitrajı & Yakıt İkamesi</div>
            <div className="kpi-value mono" style={{ color: '#34d399' }}>
              {(snapshot.totals.savingsTLDaily / 1000000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} M₺/gün
            </div>
            <div className="kpi-sub">
              {(snapshot.totals.gasDisplacedM3Daily / 1000000).toFixed(1)}M m³ doğalgaz ikamesi • %50’ye kadar tasarruf
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#34d399' }}>
            <Flame size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Önlenen Karbon Salımı</div>
            <div className="kpi-value mono" style={{ color: '#c084fc' }}>
              {snapshot.totals.co2AvoidedTonsDaily.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton CO₂/gün
            </div>
            <div className="kpi-sub">
              Fosil yakıta göre %70’e kadar CO₂ azaltımı
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'rgba(168, 85, 247, 0.14)', color: '#c084fc' }}>
            <CloudOff size={20} />
          </div>
        </div>
      </section>

      {activeTab === 'map' && (
        <main style={{ flex: 1 }}>
          <div className="map-workspace">
            {/* Sol: Sadeleştirilmiş Kontrol & Top 5 Önerilen İl Paneli */}
            <aside className="panel-card" style={{ maxHeight: '680px' }}>
              <div className="panel-header">
                <div className="panel-title">
                  <SlidersHorizontal size={15} color="#fbbf24" />
                  <span>Harita Katmanı & Kurulum Skoru</span>
                </div>
              </div>
              <div className="panel-body">
                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>
                  1. Harita Görünüm Modu
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                  <button
                    onClick={() => setMapLayerMode('suitability')}
                    className={`toggle-pill ${mapLayerMode === 'suitability' ? 'active' : ''}`}
                    style={{ justifyContent: 'center', fontWeight: 700, marginBottom: 0 }}
                  >
                    ⭐ Kurulum Skoru
                  </button>
                  <button
                    onClick={() => setMapLayerMode('balance')}
                    className={`toggle-pill ${mapLayerMode === 'balance' ? 'active' : ''}`}
                    style={{ justifyContent: 'center', fontWeight: 700, marginBottom: 0 }}
                  >
                    ⚡ Saatlik Denge
                  </button>
                </div>

                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>
                  2. Doğrudan Sıcak Hava Kullanımı
                </div>
                {Object.values(OPERATION_MODES).map((m) => (
                  <button
                    key={m.id}
                    className={`mode-btn ${modeKey === m.id ? 'active' : ''}`}
                    onClick={() => setModeKey(m.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{m.shortLabel}</span>
                      <span className="badge badge-amber">{m.efficiencyRange}</span>
                    </div>
                  </button>
                ))}

                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', margin: '10px 0 6px' }}>
                  3. En Mantıklı 5 Kurulum İli
                </div>
                <div style={{ display: 'grid', gap: 5, marginBottom: 12 }}>
                  {TOP_5_SUITABLE_PROVINCES.map((p, idx) => (
                    <div
                      key={p.plate}
                      onClick={() => setSelectedPlate(p.plate)}
                      className={`toggle-pill ${selectedPlate === p.plate ? 'active' : ''}`}
                      style={{ marginBottom: 0, padding: '6px 9px' }}
                    >
                      <span>
                        <b style={{ color: '#facc15' }}>★{idx + 1}</b> {p.name}
                      </span>
                      <span className="badge badge-green mono">{p.suitability.suitabilityScore}/100</span>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6 }}>
                  4. Katman Seçenekleri
                </div>
                <div className={`toggle-pill ${showTop5Stars ? 'active' : ''}`} onClick={() => setShowTop5Stars((v) => !v)}>
                  <span>⭐ Önerilen İlk 5 Nokta</span>
                  <b>{showTop5Stars ? 'Açık' : 'Kapalı'}</b>
                </div>
                <div className={`toggle-pill ${showAfterBattery ? 'active' : ''}`} onClick={() => setShowAfterBattery((v) => !v)}>
                  <span>🔥 TaşKalkan Devrede</span>
                  <b>{showAfterBattery ? 'Sonrası' : 'Ham'}</b>
                </div>
                <div className={`toggle-pill ${showPins ? 'active' : ''}`} onClick={() => setShowPins((v) => !v)}>
                  <span>📍 Tesis & Taş Ocağı Pinleri</span>
                  <b>{showPins ? 'Açık' : 'Kapalı'}</b>
                </div>
              </div>
            </aside>

            {/* Orta: Türkiye 81 İl Haritası */}
            <section className="panel-card" style={{ minHeight: '665px' }}>
              <div className="panel-header">
                <div className="panel-title">
                  <Layers size={15} color="#10b981" />
                  <span>
                    {mapLayerMode === 'suitability'
                      ? 'Türkiye “Nerede Kurmak Mantıklı?” (EPİAŞ YAT/SHURA + Tarım Isısı Skoru)'
                      : `Türkiye Saatlik Üretim vs Gereken Üretim — Saat ${String(hour).padStart(2, '0')}:00`}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#94a3b8' }}>
                  İl sınırına veya ★ yıldıza tıklayın
                </div>
              </div>
              <div style={{ position: 'relative', width: '100%', height: '620px' }}>
                {geoError ? (
                  <div style={{ padding: 24, color: '#f87171' }}>Harita verisi yüklenemedi: {geoError}</div>
                ) : !geoJson ? (
                  <div style={{ padding: 24, color: '#94a3b8' }}>Türkiye 81 İl GeoJSON sınırları yükleniyor...</div>
                ) : (
                  <TurkeyEnergyMap
                    geoJson={geoJson}
                    snapshot={snapshot}
                    selectedPlate={selectedPlate}
                    onSelectPlate={setSelectedPlate}
                    mapLayerMode={mapLayerMode}
                    showChoropleth={showChoropleth}
                    showAfterBattery={showAfterBattery}
                    showPins={showPins}
                    showTop5Stars={showTop5Stars}
                    pinCategories={pinCategories}
                  />
                )}
              </div>
            </section>

            {/* Sağ: İl & Semt Karar Kartı */}
            <ProvinceDetailDrawer
              snapshot={snapshot}
              selectedPlate={selectedPlate}
              onSelectPlate={setSelectedPlate}
              modeKey={modeKey}
              materialKey={materialKey}
              showAfterBattery={showAfterBattery}
            />
          </div>

          <div style={{ padding: '0 20px 24px' }}>
            <HourlySimulatorPanel
              snapshot={snapshot}
              hour={hour}
              onHourChange={(h) => {
                setIsPlaying(false);
                setHour(h);
              }}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
            />
          </div>
        </main>
      )}

      {activeTab === 'engineering' && (
        <EngineeringLabTab
          modeKey={modeKey}
          onModeChange={setModeKey}
          materialKey={materialKey}
          onMaterialChange={setMaterialKey}
        />
      )}

      {activeTab === 'overview' && (
        <NationalOverviewTab snapshot={snapshot} hour={hour} onJumpToMapProvince={handleJumpToProvince} />
      )}

      {activeTab === 'ai' && (
        <AiForecastTab
          forecastData={forecastData}
          scenarioKey={scenarioKey}
          onScenarioChange={setScenarioKey}
          horizonMonths={horizonMonths}
          onHorizonChange={setHorizonMonths}
          selectedPlate={selectedPlate}
          onSelectPlate={setSelectedPlate}
        />
      )}
    </div>
  );
}
