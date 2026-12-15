import { verifyEquipmentCompatibility, type CompatibilityResult, type Phase } from '../deshsolar/equipmentCompatibility';
import { verifiedEquipmentRegistry } from '../deshsolar/verifiedEquipmentRegistry';

export const choices = {
  panelClass: ['industrial','dc','portable','unknown'],
  architecture: ['on-grid','off-grid','hybrid','VFD','BLDC','portable','unknown'],
  voltageClass: ['low','high','unknown','none'],
  batteryClass: ['low','high','megawatt','portable','none','unknown'],
  phase: ['single','three','unknown'], requiredPhase: ['single','three','unknown'],
} as const;
export const fields = ['panelW','voc','vmp','imp','isc','vocCoeff','series','parallel','cold','hot','maxVoc','mpptMin','mpptMax','maxImp','maxIsc','maxPvW','batteryMin','batteryMax','invBatMin','invBatMax','continuous','surge','load','peak','storage','modules'] as const;
export type Field = typeof fields[number];
export type State = { mode:'manual'|'verified'; classes: Record<keyof typeof choices,string>; values:Record<Field,string>; ids:{panel:string;inverter:string;battery:string} };
export const initialCompatibilityState=():State=>({mode:'manual',classes:{panelClass:'unknown',architecture:'unknown',voltageClass:'unknown',batteryClass:'unknown',phase:'unknown',requiredPhase:'unknown'},values:Object.fromEntries(fields.map(k=>[k,''])) as Record<Field,string>,ids:{panel:'',inverter:'',battery:''}});
export type Check={code:string;status:'pass'|'fail'|'review';actual?:number;limit?:number;unit?:string};
export function parseCompatibility(s:string,field:Field):number|undefined {
 const t=s.replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim();if(!t)return undefined;
 if(!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))throw new RangeError(field);
 const n=Number(t);if(!Number.isFinite(n)||Math.abs(n)>1e9)throw new RangeError(field);
 if(field==='vocCoeff'){if(n>=0||n< -2)throw new RangeError(field);}
 else if(field==='cold'||field==='hot'){if(n< -80||n>120)throw new RangeError(field);}
 else if(field==='storage'){if(n<0)throw new RangeError(field);}
 else if(n<=0||(['series','parallel','modules'].includes(field)&&(!Number.isSafeInteger(n)||n>10000)))throw new RangeError(field);
 return n;
}
export function readValues(s:State){return Object.fromEntries(fields.map(k=>[k,parseCompatibility(s.values[k],k)])) as Record<Field,number|undefined>;}
export function manualScreen(s:State){
 for(const k of Object.keys(choices) as (keyof typeof choices)[])if(!(choices[k] as readonly string[]).includes(s.classes[k]))throw new RangeError(k);
 const v=readValues(s), c=s.classes, checks:Check[]=[];
 const pair=(lo:Field,hi:Field)=>{if(v[lo]!==undefined&&v[hi]!==undefined&&v[lo]!>v[hi]!)throw new RangeError(lo);};
 pair('mpptMin','mpptMax');pair('batteryMin','batteryMax');pair('invBatMin','invBatMax');pair('vmp','voc');pair('imp','isc');pair('continuous','surge');pair('load','peak');pair('cold','hot');
 const compare=(code:string,actual:number|undefined,limit:number|undefined,unit:string,lower=false)=>{checks.push({code,status:actual===undefined||limit===undefined?'review':(lower?actual>=limit:actual<=limit)?'pass':'fail',actual,limit,unit});};
 const mul=(...x:(number|undefined)[])=>x.some(n=>n===undefined)?undefined:x.reduce<number>((a,b)=>a*b!,1);
 const coldFactor=v.cold===undefined||v.vocCoeff===undefined?undefined:1+v.vocCoeff/100*(v.cold-25);
 if(coldFactor!==undefined&&coldFactor<=0)throw new RangeError('cold');
 const coldVoc=mul(v.voc,v.series,coldFactor), nominal=mul(v.vmp,v.series);
 compare('coldVoc',coldVoc,v.maxVoc,'V');compare('mpptLow',nominal,v.mpptMin,'V',true);compare('mpptHigh',nominal,v.mpptMax,'V');compare('imp',mul(v.imp,v.parallel),v.maxImp,'A');compare('isc',mul(v.isc,v.parallel),v.maxIsc,'A');compare('pvPower',mul(v.panelW,v.series,v.parallel),v.maxPvW,'W');
 if(c.batteryClass!=='none'){compare('batteryLow',v.batteryMin,v.invBatMin,'V',true);compare('batteryHigh',v.batteryMax,v.invBatMax,'V');}
 compare('continuous',v.load,v.continuous,'kW');compare('surge',v.peak,v.surge,'kW');
 checks.push({code:'phase',status:c.phase==='unknown'||c.requiredPhase==='unknown'?'review':c.phase===c.requiredPhase?'pass':'fail'});
 checks.push({code:'mpptMapping',status:'review'},{code:'manufacturer',status:'review'});
 if(c.batteryClass!=='none')checks.push({code:'bms',status:'review'});
 return {status:checks.some(x=>x.status==='fail')?'FAIL' as const:'REVIEW' as const,checks};
}
export const registryFor=(kind:'panel'|'battery'|'inverter')=>verifiedEquipmentRegistry.filter(x=>x.kind===kind);
export function verifiedScreen(s:State):CompatibilityResult {
 // Registry records are curated separately. No fabricated evidence from manual inputs.
 const get=(kind:'panel'|'battery'|'inverter')=>registryFor(kind).find(x=>x.productId===s.ids[kind]);
 const p=get('panel'),i=get('inverter'),b=get('battery');
 const read=(k:Field)=>parseCompatibility(s.values[k],k);
 const series=read('series'),parallel=read('parallel'),cold=read('cold'),hot=read('hot');
 if(cold!==undefined&&hot!==undefined&&cold>=hot)throw new RangeError('cold');
 const r=verifyEquipmentCompatibility({panel:p?.kind==='panel'?p:undefined,inverter:i?.kind==='inverter'?i:undefined,battery:b?.kind==='battery'?b:undefined,pvString:series!==undefined&&parallel!==undefined&&cold!==undefined&&hot!==undefined?{panelsInSeries:series,parallelStrings:parallel,lowestDesignTemperatureC:cold,highestCellTemperatureC:hot}:undefined,requiredPhase:s.classes.requiredPhase==='unknown'?undefined:s.classes.requiredPhase as Phase,requiredContinuousAcKw:read('load'),requiredSurgeAcKw:read('peak'),requiredUsableStorageKWh:read('storage'),batteryModulesParallel:read('modules')});
 // The existing engine still needs per-MPPT mapping and final technical review.
 return {...r,status:r.status==='FAIL'?'FAIL':'REVIEW'};
}
