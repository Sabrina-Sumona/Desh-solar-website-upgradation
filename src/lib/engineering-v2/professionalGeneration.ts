import { tiltFactor, bifacialFactor, temperatureFactor, cableLoss, documentGridProxy, type CableInput } from './calculations';
export type GridArchitecture = 'on-grid' | 'off-grid' | 'hybrid';
export type ScenarioInput = {capacityW:number; referenceIrradiation:number; dustLossPct:number; signedTiltDeg:number; bifacialityPct:number; rearIrradiancePct:number; temperatureLossPctPerC:number; cellTempC:number; cable:CableInput; inverterEfficiencyPct:number; gridHours:number; architecture:GridArchitecture; daylightHours:number; daylightOutageHours:number; acknowledge:boolean};
const range=(v:number,min:number,max:number,key:string)=>{if(!Number.isFinite(v)||v<min||v>max)throw new RangeError(key);return v;};
export function scenarioFactors(x:ScenarioInput){
  range(x.capacityW,0.001,1e9,'capacity');
  const cable=cableLoss(x.cable);
  const strings=x.capacityW/cable.stringW;
  if(!Number.isSafeInteger(strings)||strings<1)throw new RangeError('strings');
  const availability=documentGridProxy(range(x.gridHours,0,24,'gridHours'));
  if(!['on-grid','off-grid','hybrid'].includes(x.architecture))throw new RangeError('architecture');
  let grid=1;
  if(x.architecture==='on-grid'){
    const daylight=range(x.daylightHours,.1,24,'daylightHours');
    const outage=range(x.daylightOutageHours,0,Math.min(daylight,24-x.gridHours),'daylightOutageHours');
    if(24-x.gridHours-outage>24-daylight+1e-9)throw new RangeError('daylightOutageHours');
    grid=1-outage/daylight;
  }
  return {factors:{dust:1-range(x.dustLossPct,0,100,'dustLossPct')/100,tilt:tiltFactor(x.signedTiltDeg),bifacial:bifacialFactor(x.bifacialityPct,x.rearIrradiancePct),temperature:temperatureFactor(x.temperatureLossPctPerC,x.cellTempC),cable:cable.efficiency,inverter:range(x.inverterEfficiencyPct,0.1,100,'inverterEfficiencyPct')/100,grid},cable,strings,availability};
}
/** Independent, ideal irradiation scenario; never accepts the net PVOUT registry as its baseline. */
export function calculateScenario(x:ScenarioInput){
  const diagnostics=scenarioFactors(x);
  if(!x.acknowledge)return {...diagnostics,status:'REVIEW_REQUIRED' as const};
  const baseDailyKWh=x.capacityW/1000*range(x.referenceIrradiation,.01,12,'referenceIrradiation');
  const combined=Object.values(diagnostics.factors).reduce((a,b)=>a*b,1);
  const dailyKWh=baseDailyKWh*combined;
  return {...diagnostics,status:'DRAFT_SCENARIO' as const,baseDailyKWh,combined,dailyKWh,monthlyKWh:dailyKWh*30,annualKWh:dailyKWh*365};
}
