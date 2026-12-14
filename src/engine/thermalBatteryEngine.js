import {
  HOURLY_PROFILE_TR,
  OPERATION_MODES,
  PROVINCES_DATA,
  STORAGE_MATERIALS,
} from '../data/turkeyEnergyData.js';

/**
 * Bir il için 24 saatlik (00:00–23:00) üretim, talep, taş batarya şarj/deşarj ve COP31 etki profilini hesaplar.
 * Türkiye genelinde toplam puant talep 19:00–20:00 saatlerinde ~60,2 GW seviyesine kalibre edilmiştir.
 */
export function computeProvince24h(province, modeKey = 'agro_drying', materialKey = 'basalt', adoptionPct = 100) {
  const mode = OPERATION_MODES[modeKey] || OPERATION_MODES.agro_drying;
  const material = STORAGE_MATERIALS[materialKey] || STORAGE_MATERIALS.basalt;
  const adoptionFactor = Math.max(0.1, Math.min(1.5, adoptionPct / 100));

  // Ulusal kalibrasyon katsayısı: 19:00 pik puant talebi tam 60,2 GW (TEİAŞ 2026 zirvesi) olacak şekilde ölçeklenir.
  const TR_GRID_SCALE = 0.82375;

  const hourlyRaw = HOURLY_PROFILE_TR.map((h) => {
    const solarMW = province.generationMix.solarMW * h.solarFactor * 0.92 * TR_GRID_SCALE;
    const windMW = province.generationMix.windMW * h.windFactor * 0.88 * TR_GRID_SCALE;
    const hydroDispatch = h.hour >= 17 && h.hour <= 22 ? 0.72 : h.hour >= 10 && h.hour <= 15 ? 0.44 : 0.52;
    const hydroMW = province.generationMix.hydroMW * hydroDispatch * TR_GRID_SCALE;
    const geoBioMW = province.generationMix.geoBioMW * 0.86 * TR_GRID_SCALE;
    const thermalDispatch = h.hour >= 17 && h.hour <= 22 ? 0.74 : h.hour >= 11 && h.hour <= 14 ? 0.46 : 0.60;
    const thermalMW = province.generationMix.thermalMW * thermalDispatch * TR_GRID_SCALE;

    const totalGenMW = solarMW + windMW + hydroMW + geoBioMW + thermalMW;
    const demandMW = province.baseDemandMW * h.demandFactor * TR_GRID_SCALE;
    const rawBalanceMW = totalGenMW - demandMW;

    return {
      hour: h.hour,
      ptfTL: h.ptfTL,
      tag: h.tag,
      solarMW,
      windMW,
      hydroMW,
      geoBioMW,
      thermalMW,
      totalGenMW,
      demandMW,
      rawBalanceMW,
    };
  });

  const totalDaySurplusMWh = hourlyRaw.reduce((acc, r) => acc + (r.rawBalanceMW > 0 ? r.rawBalanceMW : 0), 0);
  const totalEveningDeficitMWh = hourlyRaw.reduce(
    (acc, r) => acc + (r.hour >= 17 && r.hour <= 22 && r.rawBalanceMW < 0 ? Math.abs(r.rawBalanceMW) : 0),
    0
  );

  const baseBatteryCapMWhTh = Math.max(
    25,
    Math.round(Math.max(totalDaySurplusMWh * 0.65, totalEveningDeficitMWh * 0.45, province.baseDemandMW * 0.85) * adoptionFactor)
  );

  const requiredVolumeM3 = (baseBatteryCapMWhTh * 1000) / material.volumetricCapKWhM3;
  const requiredStoneTons = (requiredVolumeM3 * material.densityKgM3) / 1000;

  let socMWhTh = baseBatteryCapMWhTh * 0.22;
  const hourlyLossRatePerHr = material.dailyHeatLossPct / 100 / 24;

  const maxChargeRateMW = baseBatteryCapMWhTh * 0.22;
  const maxDischargeRateMW = baseBatteryCapMWhTh * 0.24;

  const hours = hourlyRaw.map((r) => {
    socMWhTh = Math.max(0, socMWhTh * (1 - hourlyLossRatePerHr));

    let chargeMW = 0;
    let dischargeThMW = 0;
    let dischargeElecMW = 0;
    let action = 'IDLE';

    const isSolarOrCheapChargeWindow =
      (r.hour >= 10 && r.hour <= 15) || (r.hour >= 1 && r.hour <= 4) || r.rawBalanceMW > 20;
    const isPeakDischargeWindow = (r.hour >= 17 && r.hour <= 22) || (r.rawBalanceMW < -40 && r.ptfTL >= 2500);

    if (isSolarOrCheapChargeWindow && socMWhTh < baseBatteryCapMWhTh * 0.98) {
      const availableForCharge = Math.max(r.rawBalanceMW, r.solarMW * 0.35 + r.windMW * 0.25);
      const desiredElecCharge = Math.min(maxChargeRateMW, Math.max(availableForCharge, baseBatteryCapMWhTh * 0.12));
      const roomMWh = baseBatteryCapMWhTh - socMWhTh;
      const storedTh = Math.min(roomMWh, desiredElecCharge);
      chargeMW = storedTh;
      socMWhTh += storedTh;
      action = 'CHARGE';
    } else if (isPeakDischargeWindow && socMWhTh > baseBatteryCapMWhTh * 0.08) {
      const targetDisplace = Math.min(
        maxDischargeRateMW,
        Math.max(Math.abs(r.rawBalanceMW) * 0.55, province.baseDemandMW * 0.18)
      );
      const availableMWh = socMWhTh - baseBatteryCapMWhTh * 0.05;
      dischargeThMW = Math.min(availableMWh, targetDisplace);
      socMWhTh -= dischargeThMW;
      // Tek Yöntem: Soğuk Hava -> 550°C Taş -> 100-300°C Sıcak Hava (%90-99 doğrudan ısı geri kazanımı)
      dischargeElecMW = dischargeThMW * (mode.efficiencyPct / 100);
      action = 'DISCHARGE';
    }

    const netBalanceWithBatteryMW = r.rawBalanceMW + dischargeElecMW - (action === 'CHARGE' ? chargeMW * 0.35 : 0);
    const requiredProductionMW = Math.max(0, r.demandMW - dischargeElecMW);
    const remainingGapMW = Math.max(0, requiredProductionMW - r.totalGenMW);

    const ptfArbitrageTL =
      action === 'DISCHARGE'
        ? dischargeThMW * (r.ptfTL - 1250) * (mode.efficiencyPct / 100)
        : 0;
    const co2AvoidedTons = (dischargeThMW * mode.co2AvoidedKgPerMWhTh) / 1000;
    const gasDisplacedM3 = dischargeThMW * mode.gasDisplacedM3PerMWhTh;

    return {
      ...r,
      action,
      chargeMW: Number(chargeMW.toFixed(1)),
      dischargeThMW: Number(dischargeThMW.toFixed(1)),
      dischargeElecMW: Number(dischargeElecMW.toFixed(1)),
      socMWhTh: Number(socMWhTh.toFixed(1)),
      socPct: Number(((socMWhTh / baseBatteryCapMWhTh) * 100).toFixed(1)),
      netBalanceWithBatteryMW: Number(netBalanceWithBatteryMW.toFixed(1)),
      requiredProductionMW: Number(requiredProductionMW.toFixed(1)),
      remainingGapMW: Number(remainingGapMW.toFixed(1)),
      ptfArbitrageTL: Math.round(Math.max(0, ptfArbitrageTL)),
      co2AvoidedTons: Number(co2AvoidedTons.toFixed(2)),
      gasDisplacedM3: Math.round(gasDisplacedM3),
    };
  });

  const dailyRescuedEnergyKWh = Math.round(hours.reduce((s, h) => s + h.chargeMW * 1000, 0));
  const dailyDischargedMWhTh = hours.reduce((s, h) => s + h.dischargeThMW, 0);
  const dailyCO2AvoidedTons = Number(hours.reduce((s, h) => s + h.co2AvoidedTons, 0).toFixed(1));
  const dailyGasDisplacedM3 = hours.reduce((s, h) => s + h.gasDisplacedM3, 0);
  const dailySavingsTL = hours.reduce((s, h) => s + h.ptfArbitrageTL, 0);

  return {
    province,
    mode,
    material,
    batteryCapMWhTh: baseBatteryCapMWhTh,
    requiredVolumeM3: Math.round(requiredVolumeM3),
    requiredStoneTons: Math.round(requiredStoneTons),
    dailyRescuedEnergyKWh,
    dailyDischargedMWhTh: Math.round(dailyDischargedMWhTh),
    dailyCO2AvoidedTons,
    dailyGasDisplacedM3,
    dailySavingsTL,
    hours,
  };
}

/**
 * Tüm 81 il için belirli saat ve ulusal 24 saat serisini hesaplar.
 */
export function computeNationalSnapshot(hour = 13, modeKey = 'agro_drying', materialKey = 'basalt', adoptionPct = 100) {
  const provinceSims = PROVINCES_DATA.map((p) => computeProvince24h(p, modeKey, materialKey, adoptionPct));

  const nationalHourly = Array.from({ length: 24 }, (_, hr) => {
    let totalGenMW = 0;
    let totalDemandMW = 0;
    let totalSolarMW = 0;
    let totalWindMW = 0;
    let totalHydroMW = 0;
    let totalGeoBioMW = 0;
    let totalThermalMW = 0;
    let totalChargeMW = 0;
    let totalDischargeElecMW = 0;
    let totalDischargeThMW = 0;
    let totalSocMWhTh = 0;
    let totalCapMWhTh = 0;
    let totalRequiredWithBatteryMW = 0;

    for (const sim of provinceSims) {
      const h = sim.hours[hr];
      totalGenMW += h.totalGenMW;
      totalDemandMW += h.demandMW;
      totalSolarMW += h.solarMW;
      totalWindMW += h.windMW;
      totalHydroMW += h.hydroMW;
      totalGeoBioMW += h.geoBioMW;
      totalThermalMW += h.thermalMW;
      totalChargeMW += h.chargeMW;
      totalDischargeElecMW += h.dischargeElecMW;
      totalDischargeThMW += h.dischargeThMW;
      totalSocMWhTh += h.socMWhTh;
      totalCapMWhTh += sim.batteryCapMWhTh;
      totalRequiredWithBatteryMW += h.requiredProductionMW;
    }

    return {
      hour: hr,
      ptfTL: HOURLY_PROFILE_TR[hr].ptfTL,
      tag: HOURLY_PROFILE_TR[hr].tag,
      genGW: Number((totalGenMW / 1000).toFixed(2)),
      demandGW: Number((totalDemandMW / 1000).toFixed(2)),
      requiredWithBatteryGW: Number((totalRequiredWithBatteryMW / 1000).toFixed(2)),
      netBalanceGW: Number(((totalGenMW - totalDemandMW) / 1000).toFixed(2)),
      netWithBatteryGW: Number(((totalGenMW + totalDischargeElecMW - totalDemandMW) / 1000).toFixed(2)),
      solarGW: Number((totalSolarMW / 1000).toFixed(2)),
      windGW: Number((totalWindMW / 1000).toFixed(2)),
      hydroGW: Number((totalHydroMW / 1000).toFixed(2)),
      geoBioGW: Number((totalGeoBioMW / 1000).toFixed(2)),
      thermalGW: Number((totalThermalMW / 1000).toFixed(2)),
      chargeGW: Number((totalChargeMW / 1000).toFixed(2)),
      dischargeElecGW: Number((totalDischargeElecMW / 1000).toFixed(2)),
      dischargeThGW: Number((totalDischargeThMW / 1000).toFixed(2)),
      socPct: Number(((totalSocMWhTh / Math.max(1, totalCapMWhTh)) * 100).toFixed(1)),
    };
  });

  const totals = provinceSims.reduce(
    (acc, s) => {
      acc.rescuedKWhDaily += s.dailyRescuedEnergyKWh;
      acc.stoneTonsTotal += s.requiredStoneTons;
      acc.gasDisplacedM3Daily += s.dailyGasDisplacedM3;
      acc.co2AvoidedTonsDaily += s.dailyCO2AvoidedTons;
      acc.savingsTLDaily += s.dailySavingsTL;
      acc.batteryCapMWhTh += s.batteryCapMWhTh;
      return acc;
    },
    {
      rescuedKWhDaily: 0,
      stoneTonsTotal: 0,
      gasDisplacedM3Daily: 0,
      co2AvoidedTonsDaily: 0,
      savingsTLDaily: 0,
      batteryCapMWhTh: 0,
    }
  );

  const byPlate = {};
  for (const sim of provinceSims) {
    byPlate[sim.province.plate] = {
      sim,
      currentHour: sim.hours[hour],
    };
  }

  return {
    hour,
    currentNationalHour: nationalHourly[hour],
    nationalHourly,
    totals,
    byPlate,
    provinceSims,
  };
}

/**
 * Semt / İlçe İhtiyaç Ölçekleme Formülü:
 * Semt İhtiyacı = (Hane Sayısı × Ortalama Hane Tüketimi) + (Sanayi/Ticarethane/Altyapı Payı)
 */
export function computeDistrictEstimate(
  { households, avgHHC_kWhYear, industryCommercialRatio, infraRatio },
  materialKey = 'basalt',
  modeKey = 'agro_drying'
) {
  const material = STORAGE_MATERIALS[materialKey] || STORAGE_MATERIALS.basalt;
  const mode = OPERATION_MODES[modeKey] || OPERATION_MODES.agro_drying;

  const residentialKWhYear = households * avgHHC_kWhYear;
  const nonResidentialKWhYear = residentialKWhYear * (industryCommercialRatio + infraRatio);
  const totalKWhYear = residentialKWhYear + nonResidentialKWhYear;
  const totalMWhYear = totalKWhYear / 1000;

  const avgLoadMW = totalMWhYear / 8760;
  const peakNeedMW = avgLoadMW * 1.48;
  const targetBatteryMWhTh = Math.max(1.5, peakNeedMW * 0.35 * 5 * (100 / mode.efficiencyPct));
  const volumeM3 = (targetBatteryMWhTh * 1000) / material.volumetricCapKWhM3;
  const stoneTons = (volumeM3 * material.densityKgM3) / 1000;

  return {
    residentialMWhYear: Math.round(residentialKWhYear / 1000),
    nonResidentialMWhYear: Math.round(nonResidentialKWhYear / 1000),
    totalMWhYear: Math.round(totalMWhYear),
    avgLoadMW: Number(avgLoadMW.toFixed(2)),
    peakNeedMW: Number(peakNeedMW.toFixed(2)),
    targetBatteryMWhTh: Number(targetBatteryMWhTh.toFixed(1)),
    volumeM3: Math.round(volumeM3),
    stoneTons: Math.round(stoneTons),
    annualCo2AvoidedTons: Math.round((targetBatteryMWhTh * 300 * mode.co2AvoidedKgPerMWhTh) / 1000),
    annualGasDisplacedKm3: Math.round((targetBatteryMWhTh * 300 * mode.gasDisplacedM3PerMWhTh) / 1000),
  };
}

/**
 * Taş Pili vs Lityum-İyon Pil Karşılaştırması (Soğuk Hava -> 550°C Taş -> Sıcak Hava)
 */
export function computeLithiumVsStone(heatNeedKWh = 5000, materialKey = 'basalt') {
  const safeKWh = Math.max(100, Number(heatNeedKWh) || 100);
  const material = STORAGE_MATERIALS[materialKey] || STORAGE_MATERIALS.basalt;
  const stoneCapexUSD = Math.round(safeKWh * 25); // ~25 $/kWh-termal
  const lithiumCapexUSD = Math.round(safeKWh * 115); // ~115 $/kWh
  const lithium30YrUSD = lithiumCapexUSD * 3; // ~10 yıl ömür -> 30 yılda 3x değişim
  const volumeM3 = Number((safeKWh / material.volumetricCapKWhM3).toFixed(1));
  const stoneTons = Number(((volumeM3 * material.densityKgM3) / 1000).toFixed(1));
  const dailyStandbyLossKWh = Number(((safeKWh * material.dailyHeatLossPct) / 100).toFixed(1));
  const deliveredHeatKWh = Number((safeKWh * 0.95).toFixed(1)); // %90-99 doğrudan ısı geri kazanımı
  const annualSavingUSD = Math.round(((deliveredHeatKWh * 280) / 1000) * 42);
  const paybackYears = Number((stoneCapexUSD / Math.max(1, annualSavingUSD)).toFixed(1));

  return {
    heatNeedKWh: safeKWh,
    stoneCapexUSD,
    lithiumCapexUSD,
    lithium30YrUSD,
    costRatio: Number((lithiumCapexUSD / stoneCapexUSD).toFixed(1)),
    volumeM3,
    stoneTons,
    dailyStandbyLossKWh,
    deliveredHeatKWh,
    annualSavingUSD,
    paybackYears,
  };
}
