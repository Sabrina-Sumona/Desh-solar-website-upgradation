import { batteryBackup, requiredBatteryKWh } from './calculations';
export type BatteryMode = 'runtime' | 'required';
export type BatteryState = { mode: BatteryMode; values: Record<BatteryField,string> };
export type BatteryField = 'loadW'|'capacity'|'hours'|'dod'|'batteryEff'|'inverterEff'|'chargeC'|'dischargeC'|'bmsCharge'|'bmsDischarge'|'inverterLimit';
export const initialBatteryState = (): BatteryState => ({mode:'runtime',values:{loadW:'1500',capacity:'5.12',hours:'4',dod:'85',batteryEff:'95',inverterEff:'95',chargeC:'0.5',dischargeC:'0.5',bmsCharge:'',bmsDischarge:'',inverterLimit:''}});
export function batteryNumber(s:string):number {
  const a=s.trim().replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(a)?Number(a):NaN;
}
export function calculateBatteryV2(state:BatteryState) {
  if(state.mode!=='runtime'&&state.mode!=='required')throw new RangeError('mode');
  const field=(k:BatteryField,max:number,min=0)=>{const n=batteryNumber(state.values[k]);if(!Number.isFinite(n)||n<=min||n>max)throw new RangeError(k);return n;};
  const optional=(k:BatteryField)=>state.values[k].trim()===''?undefined:field(k,1e6);
  const loadKW=field('loadW',1e9)/1000,dodPct=field('dod',100),dischargeEfficiencyPct=field('batteryEff',100),inverterEfficiencyPct=field('inverterEff',100),chargeCRate=field('chargeC',20),dischargeCRate=field('dischargeC',20);
  const bmsDischargeLimitKW=optional('bmsDischarge'),bmsChargeLimitKW=optional('bmsCharge'),inverterContinuousKW=optional('inverterLimit');
  const hours=state.mode==='required'?field('hours',8760):null;
  const energyMinimumKWh=hours===null?null:requiredBatteryKWh(loadKW,hours,dodPct,dischargeEfficiencyPct,inverterEfficiencyPct);
  const powerMinimumKWh=loadKW/(dischargeCRate*inverterEfficiencyPct/100);
  const nominalKWh=energyMinimumKWh===null?field('capacity',1e6):Math.max(energyMinimumKWh,powerMinimumKWh);
  if(!Number.isFinite(nominalKWh)||nominalKWh>1e6||!Number.isFinite(powerMinimumKWh))throw new RangeError('capacity');
  const result=batteryBackup({nominalKWh,dodPct,dischargeEfficiencyPct,inverterEfficiencyPct,chargeCRate,dischargeCRate,loadKW,bmsDischargeLimitKW,bmsChargeLimitKW,inverterContinuousKW});
  // Tolerate only floating-point rounding at the exact theoretical boundary.
  const blocked=loadKW-result.estimatedACLimitKW>Math.max(1e-12,loadKW*1e-12);
  return {...result, nominalKWh,loadKW,hours,energyMinimumKWh,powerMinimumKWh,blocked,exceedsLimit:blocked,runtimeHours:blocked?null:result.deliveredACKWh/loadKW};
}
