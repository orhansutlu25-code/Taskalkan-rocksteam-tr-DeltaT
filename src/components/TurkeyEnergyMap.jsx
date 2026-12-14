import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { FACILITY_PINS, TOP_5_SUITABLE_PROVINCES } from '../data/turkeyEnergyData';

function getBalanceColor(balanceMW) {
  if (balanceMW >= 600) return '#059669';
  if (balanceMW >= 180) return '#10b981';
  if (balanceMW >= 20) return '#34d399';
  if (balanceMW > -60) return '#eab308';
  if (balanceMW > -350) return '#f97316';
  if (balanceMW > -1000) return '#ef4444';
  return '#b91c1c';
}

function getSuitabilityColor(score) {
  if (score >= 82) return '#059669';
  if (score >= 70) return '#10b981';
  if (score >= 58) return '#34d399';
  if (score >= 48) return '#eab308';
  return '#f97316';
}

const PIN_STYLES = {
  renewable: { bg: '#0ea5e9', emoji: '⚡', label: 'Yenilenebilir Üretim Odağı' },
  industry: { bg: '#f97316', emoji: '🏭', label: 'Sanayi & Kurutma OSB' },
  quarry: { bg: '#a855f7', emoji: '🪨', label: 'Atık Bazalt / Sabuntaşı Ocağı' },
};

const SEA_LABELS = [
  { name: 'K A R A D E N İ Z', lat: 42.15, lng: 35.0 },
  { name: 'MARMARA', lat: 40.72, lng: 28.15 },
  { name: 'E G E   D E N İ Z İ', lat: 38.4, lng: 25.65 },
  { name: 'A K D E N İ Z', lat: 35.9, lng: 32.8 },
];

const KEY_CITY_LABELS = [
  { name: 'İstanbul', lat: 41.15, lng: 28.85 },
  { name: 'Ankara', lat: 39.75, lng: 32.65 },
  { name: 'İzmir', lat: 38.45, lng: 27.05 },
  { name: 'Bursa', lat: 40.15, lng: 29.15 },
  { name: 'Konya', lat: 37.95, lng: 32.82 },
  { name: 'Antalya', lat: 36.85, lng: 30.72 },
  { name: 'Adana', lat: 37.18, lng: 35.52 },
  { name: 'Kayseri', lat: 38.68, lng: 35.75 },
  { name: 'Sivas', lat: 39.67, lng: 37.34 },
  { name: 'Gaziantep', lat: 37.13, lng: 37.38 },
  { name: 'Şanlıurfa', lat: 37.38, lng: 38.93 },
  { name: 'Diyarbakır', lat: 38.11, lng: 40.34 },
  { name: 'Malatya', lat: 38.5, lng: 38.2 },
  { name: 'Erzurum', lat: 40.08, lng: 41.54 },
  { name: 'Van', lat: 38.49, lng: 43.8 },
  { name: 'Trabzon', lat: 40.85, lng: 39.85 },
  { name: 'Samsun', lat: 41.21, lng: 36.13 },
  { name: 'Aydın', lat: 37.67, lng: 27.72 },
  { name: 'Eskişehir', lat: 39.59, lng: 30.99 },
];

const TURKEY_BOUNDS = L.latLngBounds([35.4, 25.3], [42.5, 45.2]);

export default function TurkeyEnergyMap({
  geoJson,
  snapshot,
  selectedPlate,
  onSelectPlate,
  mapLayerMode, // 'balance' | 'suitability'
  showChoropleth,
  showAfterBattery,
  showPins,
  showTop5Stars,
  pinCategories,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geoLayerRef = useRef(null);
  const pinsLayerRef = useRef(null);
  const starsLayerRef = useRef(null);
  const hasFittedRef = useRef(false);
  const snapshotRef = useRef(snapshot);
  const onSelectRef = useRef(onSelectPlate);

  snapshotRef.current = snapshot;
  onSelectRef.current = onSelectPlate;

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [39.05, 35.25],
      zoom: 6,
      minZoom: 5,
      maxZoom: 11,
      maxBounds: TURKEY_BOUNDS.pad(0.18),
      maxBoundsViscosity: 0.85,
      zoomControl: true,
      attributionControl: true,
    });

    map.attributionControl.setPrefix('TaşKalkan (RockSteam-TR) • 81 İl Türkiye Haritası');

    const graticuleLayer = L.layerGroup().addTo(map);
    for (let lat = 34; lat <= 44; lat += 2) {
      L.polyline([[lat, 24], [lat, 47]], { color: 'rgba(148, 163, 184, 0.12)', weight: 1, dashArray: '4 6', interactive: false }).addTo(graticuleLayer);
    }
    for (let lng = 26; lng <= 46; lng += 2) {
      L.polyline([[34, lng], [44, lng]], { color: 'rgba(148, 163, 184, 0.12)', weight: 1, dashArray: '4 6', interactive: false }).addTo(graticuleLayer);
    }

    SEA_LABELS.forEach((sea) => {
      L.marker([sea.lat, sea.lng], {
        interactive: false,
        icon: L.divIcon({
          className: 'custom-pin-wrapper',
          html: `<div style="color:rgba(56,189,248,0.34); font-size:11px; font-weight:700; letter-spacing:0.22em; white-space:nowrap; pointer-events:none;">${sea.name}</div>`,
          iconSize: [140, 18],
          iconAnchor: [70, 9],
        }),
      }).addTo(graticuleLayer);
    });

    const labelsLayer = L.layerGroup().addTo(map);
    KEY_CITY_LABELS.forEach((city) => {
      L.marker([city.lat, city.lng], {
        interactive: false,
        icon: L.divIcon({
          className: 'custom-pin-wrapper',
          html: `<div style="color:rgba(248,250,252,0.86); font-size:10px; font-weight:700; text-shadow:0 1px 4px rgba(0,0,0,0.95); white-space:nowrap; pointer-events:none;">${city.name}</div>`,
          iconSize: [70, 14],
          iconAnchor: [35, 7],
        }),
      }).addTo(labelsLayer);
    });

    pinsLayerRef.current = L.layerGroup().addTo(map);
    starsLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    setTimeout(() => map.invalidateSize(), 120);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      hasFittedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !geoJson) return;

    if (geoLayerRef.current) {
      geoLayerRef.current.remove();
      geoLayerRef.current = null;
    }

    const layer = L.geoJSON(geoJson, {
      style: (feature) => {
        const plate = feature.properties?.number;
        const entry = snapshot.byPlate[plate];
        const isSelected = plate === selectedPlate;
        const balanceMW = entry
          ? showAfterBattery
            ? entry.currentHour.netBalanceWithBatteryMW
            : entry.currentHour.rawBalanceMW
          : 0;
        const suitScore = entry ? entry.sim.province.suitability.suitabilityScore : 50;

        const fill = !showChoropleth
          ? '#1e293b'
          : mapLayerMode === 'suitability'
          ? getSuitabilityColor(suitScore)
          : getBalanceColor(balanceMW);

        return {
          fillColor: fill,
          fillOpacity: showChoropleth ? (isSelected ? 0.94 : 0.78) : 0.35,
          color: isSelected ? '#fbbf24' : '#e2e8f0',
          weight: isSelected ? 2.8 : 0.9,
          opacity: isSelected ? 1 : 0.55,
        };
      },
      onEachFeature: (feature, featureLayer) => {
        const plate = feature.properties?.number;
        const entry = snapshotRef.current.byPlate[plate];
        if (!entry) return;

        const { sim, currentHour } = entry;
        const activeBalance = showAfterBattery
          ? currentHour.netBalanceWithBatteryMW
          : currentHour.rawBalanceMW;
        const statusColor = activeBalance >= 0 ? '#34d399' : '#f87171';

        const popupHtml = `
          <div style="font-family: Inter, sans-serif; line-height: 1.45;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(148,163,184,0.2); padding-bottom:6px; margin-bottom:8px;">
              <div>
                <div style="font-size:15px; font-weight:800; color:#f8fafc;">${sim.province.name} <span style="color:#94a3b8; font-weight:500; font-size:12px;">(${plate})</span></div>
                <div style="font-size:11px; color:#fbbf24; font-weight:700;">⭐ Kurulum Skoru: ${sim.province.suitability.suitabilityScore}/100</div>
              </div>
              <span style="background:${activeBalance >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}; color:${statusColor}; font-size:11px; font-weight:700; padding:3px 8px; border-radius:999px;">
                ${activeBalance >= 0 ? '+' : ''}${Math.round(activeBalance)} MW
              </span>
            </div>

            <div style="font-size:11px; color:#cbd5e1; margin-bottom:7px;">
              <b>Neden Burası?</b> ${sim.province.suitability.whyHere}
            </div>

            <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.28); border-radius:8px; padding:7px 9px; margin-bottom:8px; font-size:11.5px;">
              <div style="font-weight:700; color:#fbbf24; margin-bottom:3px;">🪨 Soğuk Hava → 550°C Taş → Sıcak Hava</div>
              <div>Kapasite: <b>${sim.batteryCapMWhTh.toLocaleString('tr-TR')} MWh<sub>th</sub></b> • Taş: <b>${sim.requiredStoneTons.toLocaleString('tr-TR')} ton</b> (${sim.requiredVolumeM3.toLocaleString('tr-TR')} m³)</div>
              <div>Günlük Kayıp: <b>~%5</b> • Isı Verimi: <b>%90–99</b></div>
            </div>

            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:5px; font-size:11px; text-align:center;">
              <div style="background:#0b1324; padding:5px; border-radius:6px;">
                <div style="color:#94a3b8; font-size:10px;">Önlenen CO₂</div>
                <div style="color:#34d399; font-weight:700;">${sim.dailyCO2AvoidedTons} t/g</div>
              </div>
              <div style="background:#0b1324; padding:5px; border-radius:6px;">
                <div style="color:#94a3b8; font-size:10px;">İkame Doğalgaz</div>
                <div style="color:#38bdf8; font-weight:700;">${(sim.dailyGasDisplacedM3 / 1000).toFixed(1)}k m³</div>
              </div>
              <div style="background:#0b1324; padding:5px; border-radius:6px;">
                <div style="color:#94a3b8; font-size:10px;">Tasarruf</div>
                <div style="color:#fde047; font-weight:700;">${(sim.dailySavingsTL / 1000).toFixed(0)}k ₺</div>
              </div>
            </div>
          </div>
        `;

        featureLayer.bindPopup(popupHtml, { maxWidth: 330 });
        featureLayer.bindTooltip(
          `<b>${sim.province.name}</b> • Skor: <b>${sim.province.suitability.suitabilityScore}/100</b> | Denge: ${activeBalance >= 0 ? '+' : ''}${Math.round(activeBalance)} MW`,
          { sticky: true, direction: 'top', opacity: 0.94 }
        );

        featureLayer.on('click', () => {
          onSelectRef.current(plate);
        });
      },
    }).addTo(map);

    layer.bringToBack();
    geoLayerRef.current = layer;

    if (!hasFittedRef.current) {
      map.invalidateSize();
      map.fitBounds(layer.getBounds(), { padding: [14, 14] });
      hasFittedRef.current = true;
    }
  }, [geoJson, snapshot, selectedPlate, mapLayerMode, showChoropleth, showAfterBattery]);

  // Katman 2: Kaynak & Tesis İşaretçileri
  useEffect(() => {
    const pinsLayer = pinsLayerRef.current;
    if (!pinsLayer) return;
    pinsLayer.clearLayers();
    if (!showPins) return;

    FACILITY_PINS.filter((pin) => pinCategories[pin.category]).forEach((pin) => {
      const style = PIN_STYLES[pin.category];
      if (!style) return;
      const icon = L.divIcon({
        className: 'custom-pin-wrapper',
        html: `<div class="pin-badge" style="background:${style.bg};" title="${pin.name}">${style.emoji}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([pin.lat, pin.lng], { icon });
      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; line-height: 1.45;">
          <div style="font-size:10.5px; font-weight:700; text-transform:uppercase; color:${style.bg}; margin-bottom:2px;">
            ${style.emoji} ${style.label}
          </div>
          <div style="font-size:14px; font-weight:800; color:#f8fafc; margin-bottom:4px;">${pin.name}</div>
          <div style="font-size:11.5px; color:#cbd5e1; margin-bottom:6px;"><b>İl:</b> ${pin.province} • <b>Kapasite:</b> ${pin.capacity}</div>
          <div style="font-size:11.5px; color:#94a3b8; background:#1e293b; padding:7px 8px; border-radius:8px;">${pin.detail}</div>
        </div>
      `);
      marker.addTo(pinsLayer);
    });
  }, [showPins, pinCategories]);

  // En Yüksek Skorlu İlk 5 Kurulum Noktası (★1..★5)
  useEffect(() => {
    const starsLayer = starsLayerRef.current;
    if (!starsLayer) return;
    starsLayer.clearLayers();
    if (!showTop5Stars) return;

    TOP_5_SUITABLE_PROVINCES.forEach((p, idx) => {
      const icon = L.divIcon({
        className: 'custom-pin-wrapper',
        html: `<div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#facc15,#f97316);color:#090e1a;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 0 14px rgba(250,204,21,0.85);">★${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const marker = L.marker([p.lat, p.lng], { icon });
      marker.on('click', () => onSelectRef.current(p.plate));
      marker.bindTooltip(`⭐ #${idx + 1} Önerilen Kurulum: <b>${p.name}</b> (${p.suitability.suitabilityScore}/100)`, { direction: 'top' });
      marker.addTo(starsLayer);
    });
  }, [showTop5Stars]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '620px' }}>
      <div
        ref={mapContainerRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at 50% 45%, #0c1b33 0%, #060d1b 85%)',
        }}
      />

      <button
        onClick={() => {
          if (mapInstanceRef.current && geoLayerRef.current) {
            mapInstanceRef.current.fitBounds(geoLayerRef.current.getBounds(), { padding: [14, 14] });
          }
        }}
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 600,
          background: 'rgba(15, 23, 42, 0.92)',
          color: '#f8fafc',
          border: '1px solid rgba(148, 163, 184, 0.3)',
          borderRadius: 8,
          padding: '6px 10px',
          fontSize: 11.5,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        🇹🇷 Türkiye’ye Odakla
      </button>

      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: 14,
          zIndex: 600,
          background: 'rgba(15, 23, 42, 0.92)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: '10px',
          padding: '9px 12px',
          fontSize: '11px',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: 5, color: '#e2e8f0' }}>
          {mapLayerMode === 'suitability'
            ? 'Taş Pili Kurulum Skoru (SHURA 2022–2024 Kısıt + 2035 LMP + Tarım Isısı)'
            : `Saat ${String(snapshot.hour).padStart(2, '0')}:00 İl Enerji Dengesi (${showAfterBattery ? 'TaşKalkan Sonrası' : 'Ham Şebeke'})`}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#059669' }} /> {mapLayerMode === 'suitability' ? '82–100 En Uygun' : 'Fazla (+600 MW)'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#34d399' }} /> {mapLayerMode === 'suitability' ? '58–81 Uygun' : 'Hafif Fazla'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#eab308' }} /> {mapLayerMode === 'suitability' ? '48–57 Orta' : 'Dengede'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#f97316' }} /> {mapLayerMode === 'suitability' ? '<48 Sınırlı' : 'Açık'}
          </span>
          {showTop5Stars && <span>★1–5 Önerilen İlk 5 İl</span>}
        </div>
      </div>
    </div>
  );
}
