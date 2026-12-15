/** Draft planning models from the teammate's four-page requirements (15 Dec 2026).
 * No installation approval. No catalog or customer-state mutations. All units explicit.
 */
export const MODEL_STATUS = 'DRAFT_ENGINEERING_REVIEW' as const;
const finite = (n: number, name: string, min = 0, max = Number.MAX_VALUE) => {
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(`${name}: expected finite value in [${min}, ${max}]`);
  return n;
};
const positive = (n: number, name: string) => { finite(n, name); if (n <= 0) throw new RangeError(`${name}: must be positive`); return n; };
const integer = (n: number, name: string, min = 0) => { finite(n, name, min); if (!Number.isSafeInteger(n)) throw new RangeError(`${name}: expected integer`); return n; };
const fraction = (n: number, name: string) => finite(n, name, 0, 100) / 100;
const validResult = (n: number) => finite(n, 'calculated result');
const periods = (dailyKWh: number) => ({ dailyKWh: validResult(dailyKWh), monthlyKWh30Days: validResult(dailyKWh * 30), annualKWh365Days: validResult(dailyKWh * 365) });
export type LocationFactor = { district: string; upazila: string; kWhPerKWpDay: number; source: string; status: 'illustrative' | 'reviewed' | 'data-validated'; baseline: 'net-pv-output' | 'unadjusted-reference' | 'unknown' };
/** Empty until an approved numerical dataset is supplied; never invent district values. */
export const locationFactors: readonly LocationFactor[] = [];
export function lookupLocation(district: string, upazila: string) {
  return locationFactors.find(x => x.district === district && x.upazila === upazila) ?? null;
}
export function normalGeneration(capacityW: number, location: LocationFactor) {
  // DESHSOLAR_GENERATION_V2_LOCATION_RANGE: supplied GSA 2.0 regional dataset; do not clamp.
  const registryBaseline = location.status === 'data-validated' && location.baseline === 'net-pv-output';
  const f = finite(location.kWhPerKWpDay, 'location factor', registryBaseline ? 3.6364 : 3.5, registryBaseline ? 4.2428 : 4.06);
  return { ...periods(validResult(positive(capacityW, 'capacityW') / 1000 * f)), status: MODEL_STATUS, locationStatus: location.status, baseline: location.baseline };
}
export function tiltFactor(signedTiltDeg: number) {
  finite(signedTiltDeg, 'signedTiltDeg', -90, 90);
  return Math.max(0, Math.cos((23.5 - signedTiltDeg) * Math.PI / 180));
}
export function bifacialFactor(bifacialityPct: number, effectiveRearIrradiancePct: number) {
  return 1 + fraction(bifacialityPct, 'bifacialityPct') * fraction(effectiveRearIrradiancePct, 'effectiveRearIrradiancePct');
}
/** Coefficient is POSITIVE loss magnitude, not signed datasheet gamma. */
export function temperatureFactor(lossPctPerC: number, cellTempC: number) {
  finite(lossPctPerC, 'lossPctPerC', 0, 2);
  finite(cellTempC, 'cellTempC', -40, 100);
  return Math.max(0, 1 - lossPctPerC / 100 * (cellTempC - 25));
}
export type CableInput = { panelW: number; panelsInSeries: number; panelVmpV: number; oneWayM: number; crossSectionMm2: number; material: 'copper' | 'aluminum' };
export function cableLoss(x: CableInput) {
  const p = positive(x.panelW, 'panelW') * integer(x.panelsInSeries, 'panelsInSeries', 1);
  const v = positive(x.panelVmpV, 'panelVmpV') * x.panelsInSeries;
  if (x.material !== 'copper' && x.material !== 'aluminum') throw new RangeError('invalid material');
  const resistanceOhm = validResult(2 * (x.material === 'copper' ? .0172 : .0282) * finite(x.oneWayM, 'oneWayM') / positive(x.crossSectionMm2, 'crossSectionMm2'));
  const currentA = validResult(p / v);
  const lossW = validResult(currentA ** 2 * resistanceOhm);
  if (!Number.isFinite(p) || !Number.isFinite(v) || lossW >= p) throw new RangeError('Cable model outside valid range: loss >= input power or nonfinite string rating');
  return { stringW: p, stringV: v, currentA, resistanceOhm, lossW, efficiency: 1 - lossW / p, status: MODEL_STATUS };
}
/** The teammate's 24h grid proxy. Never apply automatically to an installation. */
export function documentGridProxy(gridAvailableHours: number) { return finite(gridAvailableHours, 'gridAvailableHours', 0, 24) / 24; }
export type ProfessionalInput = { capacityW: number; location: LocationFactor; dustLossPct: number; signedTiltDeg: number; bifacialityPct: number; effectiveRearIrradiancePct: number; temperatureLossPctPerC: number; cellTempC: number; cable: CableInput; inverterEfficiencyPct: number; gridFactorPct: number; acknowledgeDraftAssumptions: boolean };
export function professionalGeneration(x: ProfessionalInput) {
  // Net PV-output factors may already include the losses below. Fail closed instead of double-counting.
  if (x.location.baseline !== 'unadjusted-reference' || x.acknowledgeDraftAssumptions !== true) return { status: 'REVIEW_REQUIRED' as const, reason: 'Confirm reference baseline and draft engineering assumptions before combining factors.' };
  const base = normalGeneration(x.capacityW, x.location).dailyKWh;
  const cable = cableLoss(x.cable);
  const stringRatio = x.capacityW / cable.stringW;
  if (!Number.isSafeInteger(stringRatio) || stringRatio < 1) throw new RangeError('capacity must equal an integer number of identical modeled strings');
  const factors = { dust: 1 - fraction(x.dustLossPct, 'dustLossPct'), tilt: tiltFactor(x.signedTiltDeg), bifacial: bifacialFactor(x.bifacialityPct, x.effectiveRearIrradiancePct), temperature: temperatureFactor(x.temperatureLossPctPerC, x.cellTempC), cable: cable.efficiency, inverter: fraction(x.inverterEfficiencyPct, 'inverterEfficiencyPct'), grid: fraction(x.gridFactorPct, 'gridFactorPct') };
  return { status: MODEL_STATUS, factors, baseDailyKWh: base, ...periods(Object.values(factors).reduce((v, f) => v * f, base)), locationStatus: x.location.status };
}
export type BatteryInput = { nominalKWh: number; dodPct: number; dischargeEfficiencyPct: number; inverterEfficiencyPct: number; chargeCRate: number; dischargeCRate: number; loadKW: number; bmsDischargeLimitKW?: number; inverterContinuousKW?: number; bmsChargeLimitKW?: number };
export function batteryBackup(x: BatteryInput) {
  const cap = positive(x.nominalKWh, 'nominalKWh');
  const usableKWh = cap * fraction(x.dodPct, 'dodPct');
  const inv = fraction(x.inverterEfficiencyPct, 'inverterEfficiencyPct');
  const deliveredACKWh = validResult(usableKWh * fraction(x.dischargeEfficiencyPct, 'dischargeEfficiencyPct') * inv);
  const theoreticalDCDischargeKW = validResult(cap * finite(x.dischargeCRate, 'dischargeCRate'));
  const theoreticalDCChargeKW = validResult(cap * finite(x.chargeCRate, 'chargeCRate'));
  const dc = Math.min(theoreticalDCDischargeKW, x.bmsDischargeLimitKW === undefined ? Infinity : finite(x.bmsDischargeLimitKW, 'bmsDischargeLimitKW'));
  const estimatedACLimitKW = Math.min(dc * inv, x.inverterContinuousKW === undefined ? Infinity : finite(x.inverterContinuousKW, 'inverterContinuousKW'));
  const load = positive(x.loadKW, 'loadKW');
  const exceedsLimit = load > estimatedACLimitKW;
  return { status: MODEL_STATUS, usableKWh, deliveredACKWh, theoreticalDCDischargeKW, theoreticalDCChargeKW, estimatedACLimitKW, estimatedDCChargeLimitKW: Math.min(theoreticalDCChargeKW, x.bmsChargeLimitKW === undefined ? Infinity : finite(x.bmsChargeLimitKW, 'bmsChargeLimitKW')), exceedsLimit, runtimeHours: exceedsLimit ? null : validResult(deliveredACKWh / load), powerLimitsMissing: x.bmsDischargeLimitKW === undefined || x.inverterContinuousKW === undefined || x.bmsChargeLimitKW === undefined };
}
export function requiredBatteryKWh(loadKW: number, hours: number, dodPct: number, dischargeEfficiencyPct: number, inverterEfficiencyPct: number) {
  const efficiency = fraction(dodPct, 'dodPct') * fraction(dischargeEfficiencyPct, 'dischargeEfficiencyPct') * fraction(inverterEfficiencyPct, 'inverterEfficiencyPct');
  return validResult(positive(loadKW, 'loadKW') * positive(hours, 'hours') / positive(efficiency, 'combined usable fraction'));
}
export type LoadKind = 'resistive' | 'inductive' | 'half-wave' | 'unknown';
export type Appliance = { name: string; kind: LoadKind; watts: number; quantity: number; startupMultiplier?: number };
export function summarizeLoads(items: readonly Appliance[]) {
  const totalsW = { resistive: 0, inductive: 0, 'half-wave': 0, unknown: 0 };
  let largestMotorW = 0, peakExtraW = 0, missingSurge = false;
  for (const x of items) {
    if (!Object.prototype.hasOwnProperty.call(totalsW, x.kind)) throw new RangeError('invalid load kind');
    const w = finite(x.watts, 'watts'), q = integer(x.quantity, 'quantity');
    const total = validResult(w * q);
    totalsW[x.kind] = validResult(totalsW[x.kind] + total);
    if (q > 0 && x.kind === 'inductive') largestMotorW = Math.max(largestMotorW, w);
    if (q > 0 && x.startupMultiplier !== undefined) peakExtraW = Math.max(peakExtraW, validResult(w * (finite(x.startupMultiplier, 'startupMultiplier', 1) - 1)));
    if (total > 0 && x.kind !== 'resistive' && x.startupMultiplier === undefined) missingSurge = true;
  }
  const totalW = validResult(Object.values(totalsW).reduce((a,b)=>a+b,0));
  return { totalsW, totalW, largestMotorW, estimatedSingleStartupPeakW: validResult(totalW + peakExtraW), missingSurge };
}
export function inverterScreen(items: readonly Appliance[], marginPct = 0) {
  const s = summarizeLoads(items);
  const minimumW = validResult(Math.max(s.totalW, s.totalsW.inductive * 2, s.largestMotorW * 3, s.totalsW['half-wave'] * 5) * (1 + fraction(marginPct, 'marginPct')));
  const classes = [1,2,3,4,5,6,8,10,12,15,18,20,25,30,40,50];
  return { ...s, status: MODEL_STATUS, minimumContinuousW: minimumW, exampleClassKW: minimumW > 0 && s.totalsW.unknown === 0 ? classes.find(v=>v*1000>=minimumW) ?? null : null, needsReview: s.totalW === 0 || s.totalsW.unknown > 0 || s.missingSurge, rule: 'Proposed screening ratios only; verify surge VA, duration, power factor and manufacturer limits.' };
}
export function roofEstimate(x: { area: number; unit: 'ft2' | 'm2'; usablePct: number; mount: 'raised-flat' | 'low-tilted'; panelLengthM: number; panelWidthM: number; panelW: number }) {
  if (x.unit !== 'ft2' && x.unit !== 'm2') throw new RangeError('invalid area unit');
  if (x.mount !== 'raised-flat' && x.mount !== 'low-tilted') throw new RangeError('invalid mounting assumption');
  const grossM2 = finite(x.area, 'area') * (x.unit === 'ft2' ? .09290304 : 1);
  const usableM2 = grossM2 * fraction(x.usablePct, 'usablePct');
  const placementM2 = usableM2 * (x.mount === 'raised-flat' ? 1 : .75);
  const moduleM2 = positive(x.panelLengthM, 'panelLengthM') * positive(x.panelWidthM, 'panelWidthM');
  positive(moduleM2, 'moduleM2');
  const panelCount = integer(Math.floor(placementM2 / moduleM2), 'area-only panel count');
  return { status: MODEL_STATUS, grossM2, usableM2, placementM2, panelCount, capacityKWp: validResult(panelCount * positive(x.panelW, 'panelW') / 1000), layoutVerified: false as const };
}
/** Classification is not compatibility. Use existing evidence-gated equipmentCompatibility for electrical checks. */
export const proposedClasses = { panels: ['industrial-high-system-voltage','direct-dc'], inverterArchitectures: ['on-grid','off-grid','hybrid','VFD','BLDC'], phases: ['single','three'], inverterVoltageLabels: ['low','high'], batteryClasses: ['low-voltage','high-voltage-ESS','megawatt-scale'] } as const;
