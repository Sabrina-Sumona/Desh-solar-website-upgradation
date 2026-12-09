/**
 * Desh Solar Phase 6.1: evidence-gated electrical compatibility checks.
 * Source of truth: reviewed manufacturer documents only; NEVER infer limits
 * from product names, ratings, or search snippets.
 *
 * This is a conservative preflight for review, NOT installation approval.
 */

export type Phase = "single" | "three";
export type Chemistry = "LFP" | "NMC" | "LEAD_ACID" | "OTHER";
export type SpecEvidence = {
  manufacturer: string;
  exactModel: string;
  officialDocumentUrl: string;
  documentRevision: string;
  reviewedOn: string; // YYYY-MM-DD
  reviewedBy: string;
};
export type InverterSpec = {
  kind: "inverter";
  productId: string;
  evidence: SpecEvidence;
  phase: Phase;
  continuousAcKw: number;
  surgeAcKw: number;
  batteryVoltageMinV: number;
  batteryVoltageMaxV: number;
  supportedChemistries: Chemistry[];
  maximumBatteryChargeA: number;
  maximumBatteryDischargeA: number;
  maximumPvVocV: number;
  mpptVoltageMinV: number;
  mpptVoltageMaxV: number;
  maximumPvInputCurrentA: number;
  maximumPvShortCircuitCurrentA: number;
  maximumPvInputPowerW: number;
};
export type BatterySpec = {
  kind: "battery";
  productId: string;
  evidence: SpecEvidence;
  chemistry: Chemistry;
  nominalVoltageV: number;
  voltageMinV: number;
  voltageMaxV: number;
  usableEnergyKWh: number;
  continuousDischargeA: number;
  continuousChargeA: number;
  bmsProtocol: string | null;
  supportedInverterModels: string[] | null;
};
export type PanelSpec = {
  kind: "panel";
  productId: string;
  evidence: SpecEvidence;
  ratedW: number;
  vocV: number;
  vmpV: number;
  iscA: number;
  impA: number;
  vocTempCoefficientPctPerC: number; // usually negative, e.g. -0.28
};
export type VerifiedProductSpec = InverterSpec | BatterySpec | PanelSpec;
export type PvString = {
  panelsInSeries: number;
  parallelStrings: number;
  lowestDesignTemperatureC: number;
  highestCellTemperatureC: number;
};
export type CompatibilityInput = {
  inverter?: InverterSpec | null;
  battery?: BatterySpec | null;
  panel?: PanelSpec | null;
  pvString?: PvString | null;
  requiredPhase?: Phase;
  requiredContinuousAcKw?: number;
  requiredSurgeAcKw?: number;
  requiredUsableStorageKWh?: number;
  batteryModulesParallel?: number;
};
export type CompatibilityResult = {
  status: "FAIL" | "REVIEW" | "PASS_PRELIMINARY";
  blockers: string[];
  missing: string[];
  checksPassed: string[];
  disclaimer: string;
};

const disclaimer = "Preliminary engineering screening only. Not an installation approval. Confirm manufacturer interconnection, protections, cable sizing, grounding, fire requirements and site conditions with a qualified engineer.";
const validPositive = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;
const validNonNegative = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const hasEvidence = (e: SpecEvidence | undefined): boolean => !!e &&
  [e.manufacturer, e.exactModel, e.officialDocumentUrl, e.documentRevision, e.reviewedOn, e.reviewedBy].every(s => typeof s === "string" && s.trim().length > 0) &&
  /^https:\/\//i.test(e.officialDocumentUrl) && /^\d{4}-\d{2}-\d{2}$/.test(e.reviewedOn);

/** Fail-closed evaluation. PASS_PRELIMINARY requires all required data and checks. */
export function verifyEquipmentCompatibility(input: CompatibilityInput): CompatibilityResult {
  const blockers: string[] = [];
  const missing: string[] = [];
  const checksPassed: string[] = [];
  const inv = input.inverter;
  const batt = input.battery;
  const panel = input.panel;
  const pv = input.pvString;

  if (!inv) missing.push("Verified inverter specification missing");
  if (!batt) missing.push("Verified battery specification missing");
  if (!panel) missing.push("Verified PV module specification missing");
  if (!pv) missing.push("PV string design missing");
  for (const spec of [inv, batt, panel]) {
    if (spec && !hasEvidence(spec.evidence)) missing.push(`${spec.kind}: reviewed official manufacturer evidence missing`);
  }
  if (!input.requiredPhase) missing.push("Required supply phase missing");
  if (!validPositive(input.requiredContinuousAcKw)) missing.push("Continuous AC load estimate missing");
  if (!validPositive(input.requiredSurgeAcKw)) missing.push("Surge AC load estimate missing");
  if (!validNonNegative(input.requiredUsableStorageKWh)) missing.push("Usable backup energy requirement missing");
  const modules = input.batteryModulesParallel ?? 1;
  if (!Number.isInteger(modules) || modules < 1) missing.push("Valid battery-module count missing");

  if (inv) {
    const vals = [inv.continuousAcKw, inv.surgeAcKw, inv.batteryVoltageMinV, inv.batteryVoltageMaxV,
      inv.maximumBatteryChargeA, inv.maximumBatteryDischargeA, inv.maximumPvVocV, inv.mpptVoltageMinV,
      inv.mpptVoltageMaxV, inv.maximumPvInputCurrentA, inv.maximumPvShortCircuitCurrentA,
      inv.maximumPvInputPowerW];
    if (!vals.every(validPositive) || inv.batteryVoltageMinV > inv.batteryVoltageMaxV ||
        inv.mpptVoltageMinV > inv.mpptVoltageMaxV || !inv.supportedChemistries.length)
      missing.push("Inverter: complete and coherent electrical ratings required");
    if (input.requiredPhase && inv.phase !== input.requiredPhase) blockers.push("Inverter electrical phase mismatch");
    if (validPositive(input.requiredContinuousAcKw) && inv.continuousAcKw < input.requiredContinuousAcKw)
      blockers.push("Inverter continuous AC power below required load");
    if (validPositive(input.requiredSurgeAcKw) && inv.surgeAcKw < input.requiredSurgeAcKw)
      blockers.push("Inverter surge capability below required peak");
    if (input.requiredPhase && validPositive(input.requiredContinuousAcKw) && validPositive(input.requiredSurgeAcKw) &&
        inv.phase === input.requiredPhase && inv.continuousAcKw >= input.requiredContinuousAcKw && inv.surgeAcKw >= input.requiredSurgeAcKw)
      checksPassed.push("AC phase and power capacity");
  }

  if (batt) {
    const vals = [batt.nominalVoltageV, batt.voltageMinV, batt.voltageMaxV, batt.usableEnergyKWh,
      batt.continuousDischargeA, batt.continuousChargeA];
    if (!vals.every(validPositive) || batt.voltageMinV > batt.nominalVoltageV || batt.nominalVoltageV > batt.voltageMaxV)
      missing.push("Battery: complete and coherent voltage, BMS current and usable energy ratings required");
    if (!batt.bmsProtocol || !batt.supportedInverterModels || !batt.supportedInverterModels.length)
      missing.push("Battery: manufacturer-verified BMS and inverter-model support required");
    if (validNonNegative(input.requiredUsableStorageKWh) && validPositive(batt.usableEnergyKWh) &&
        validPositive(modules) && batt.usableEnergyKWh * modules < input.requiredUsableStorageKWh)
      blockers.push("Usable battery energy below backup requirement");
  }
  if (inv && batt) {
    if (!inv.supportedChemistries.includes(batt.chemistry)) blockers.push("Battery chemistry not supported by inverter");
    if (batt.voltageMinV < inv.batteryVoltageMinV || batt.voltageMaxV > inv.batteryVoltageMaxV)
      blockers.push("Battery operating voltage falls outside inverter supported range");
    if (batt.supportedInverterModels && !batt.supportedInverterModels.includes(inv.evidence.exactModel))
      blockers.push("Manufacturer battery/inverter model pairing not approved");
    if (batt.continuousDischargeA * modules > inv.maximumBatteryDischargeA)
      blockers.push("Battery bank continuous discharge current exceeds inverter-side maximum");
    if (batt.continuousChargeA * modules > inv.maximumBatteryChargeA)
      blockers.push("Battery bank charge-current capability exceeds inverter-side charging limit; verify configuration");
    // Conservative load-current check at lowest battery operating voltage, 90% assumed inverter efficiency.
    if (validPositive(batt.voltageMinV) && validPositive(input.requiredContinuousAcKw)) {
      const requiredA = input.requiredContinuousAcKw * 1000 / (batt.voltageMinV * 0.9);
      if (requiredA > batt.continuousDischargeA * modules)
        blockers.push("Battery BMS discharge current insufficient for required AC load");
    }
    if (batt.bmsProtocol && batt.supportedInverterModels?.includes(inv.evidence.exactModel) &&
        inv.supportedChemistries.includes(batt.chemistry) &&
        batt.voltageMinV >= inv.batteryVoltageMinV && batt.voltageMaxV <= inv.batteryVoltageMaxV)
      checksPassed.push("Battery manufacturer model pairing, chemistry, voltage");
  }

  if (panel) {
    if (![panel.ratedW, panel.vocV, panel.vmpV, panel.iscA, panel.impA].every(validPositive) ||
        !Number.isFinite(panel.vocTempCoefficientPctPerC) || panel.vocTempCoefficientPctPerC >= 0)
      missing.push("PV module: full nameplate and negative Voc temperature coefficient required");
  }
  if (pv) {
    if (!Number.isInteger(pv.panelsInSeries) || pv.panelsInSeries < 1 ||
        !Number.isInteger(pv.parallelStrings) || pv.parallelStrings < 1 ||
        !Number.isFinite(pv.lowestDesignTemperatureC) || !Number.isFinite(pv.highestCellTemperatureC) ||
        pv.lowestDesignTemperatureC >= pv.highestCellTemperatureC)
      missing.push("PV string configuration and design-temperature bounds required");
  }
  if (inv && panel && pv && Number.isInteger(pv.panelsInSeries) && pv.panelsInSeries > 0 &&
      Number.isInteger(pv.parallelStrings) && pv.parallelStrings > 0 &&
      Number.isFinite(pv.lowestDesignTemperatureC) && Number.isFinite(pv.highestCellTemperatureC) &&
      Number.isFinite(panel.vocTempCoefficientPctPerC) && panel.vocTempCoefficientPctPerC < 0) {
    const coldVoc = panel.vocV * pv.panelsInSeries *
      (1 + (panel.vocTempCoefficientPctPerC / 100) * (pv.lowestDesignTemperatureC - 25));
    const minimumVmp = panel.vmpV * pv.panelsInSeries * 0.80; // not a substitute for Vmpp temperature coefficient
    const nominalVmp = panel.vmpV * pv.panelsInSeries;
    if (coldVoc > inv.maximumPvVocV) blockers.push("Cold-weather PV string Voc exceeds inverter absolute maximum");
    if (nominalVmp < inv.mpptVoltageMinV || nominalVmp > inv.mpptVoltageMaxV)
      blockers.push("Nominal PV string Vmp outside inverter MPPT window");
    if (minimumVmp < inv.mpptVoltageMinV)
      missing.push("Hot-cell PV Vmp requires manufacturer temperature coefficient verification");
    if (panel.impA * pv.parallelStrings > inv.maximumPvInputCurrentA)
      blockers.push("PV array operating input current exceeds inverter maximum");
    if (panel.iscA * pv.parallelStrings > inv.maximumPvShortCircuitCurrentA)
      blockers.push("PV array short-circuit current exceeds inverter maximum");
    if (panel.ratedW * pv.panelsInSeries * pv.parallelStrings > inv.maximumPvInputPowerW)
      blockers.push("Installed PV DC nameplate power exceeds inverter permitted input");
    missing.push("PV strings must be assigned to specific MPPT inputs; per-input current and full hot/cold operating range need engineering review");
    if (!blockers.length) checksPassed.push("PV preliminary aggregate ratings screened");
  }
  // Never return installation-ready status. Missing MPPT mapping is intentionally a REVIEW by default.
  return {
    status: blockers.length ? "FAIL" : missing.length ? "REVIEW" : "PASS_PRELIMINARY",
    blockers: [...new Set(blockers)],
    missing: [...new Set(missing)],
    checksPassed: [...new Set(checksPassed)],
    disclaimer,
  };
}
