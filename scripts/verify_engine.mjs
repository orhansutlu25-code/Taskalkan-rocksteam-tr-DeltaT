import fs from 'node:fs';
import { PROVINCE_BY_PLATE, TOP_5_SUITABLE_PROVINCES } from '../src/data/turkeyEnergyData.js';
import { computeNationalSnapshot, computeDistrictEstimate, computeLithiumVsStone } from '../src/engine/thermalBatteryEngine.js';

const geo = JSON.parse(fs.readFileSync(new URL('../public/data/tr-cities.json', import.meta.url), 'utf8'));
if (geo.features.length !== 81) throw new Error(`Expected 81 GeoJSON features, got ${geo.features.length}`);
for (const feat of geo.features) {
  const plate = feat.properties.number;
  if (!PROVINCE_BY_PLATE[plate]) throw new Error(`Missing plate ${plate}`);
}

const snap13 = computeNationalSnapshot(13, 'agro_drying', 'basalt', 100);
const snap19 = computeNationalSnapshot(19, 'agro_drying', 'basalt', 100);
const lith = computeLithiumVsStone(5000, 'basalt');
const dist = computeDistrictEstimate({ households: 100000, avgHHC_kWhYear: 3000, industryCommercialRatio: 1.0, infraRatio: 0.2 }, 'basalt', 'agro_drying');

console.log('81/81 GeoJSON OK | TOP5:', TOP_5_SUITABLE_PROVINCES.map((p) => `${p.name}:${p.suitability.suitabilityScore}`));
console.log('13:00 National:', snap13.currentNationalHour);
console.log('19:00 National:', snap19.currentNationalHour);
console.log('Lithium vs Stone (5000 kWh_th):', lith);
console.log('District sample:', dist);
console.log('ALL CHECKS PASSED');
