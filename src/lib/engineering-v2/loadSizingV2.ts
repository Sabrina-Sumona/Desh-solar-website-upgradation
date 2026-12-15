import { summarizeLoads, type Appliance, type LoadKind } from './calculations';

export type LoadRow = { id: number; name: string; preset?: string; kind: LoadKind; watts: string; qty: string; surge: string };
export type LoadState = { rows: LoadRow[]; nextId: number; margin: string; startup: 'single' | 'simultaneous' };
export const presets = [
  { id:'fan', en:'Ceiling fan', bn:'সিলিং ফ্যান', kind:'inductive', watts:'75', surge:'1.3' },
  { id:'led', en:'LED light', bn:'এলইডি লাইট', kind:'unknown', watts:'12', surge:'' },
  { id:'ac', en:'1.5 ton AC', bn:'১.৫ টন এসি', kind:'unknown', watts:'1700', surge:'' },
  { id:'fridge', en:'Refrigerator', bn:'ফ্রিজ', kind:'inductive', watts:'180', surge:'3' },
  { id:'pc', en:'Desktop PC', bn:'ডেস্কটপ কম্পিউটার', kind:'unknown', watts:'250', surge:'' },
  { id:'pump', en:'Water pump', bn:'পানির পাম্প', kind:'inductive', watts:'750', surge:'3' },
  { id:'heater', en:'Resistance heater', bn:'রেজিস্টিভ হিটার', kind:'resistive', watts:'1000', surge:'1' },
  { id:'bulb', en:'Filament bulb', bn:'ফিলামেন্ট বাল্ব', kind:'resistive', watts:'60', surge:'1' },
  { id:'microwave', en:'Microwave oven', bn:'মাইক্রোওয়েভ ওভেন', kind:'unknown', watts:'1200', surge:'' },
  { id:'custom', en:'Custom appliance', bn:'নিজস্ব যন্ত্র', kind:'unknown', watts:'', surge:'' },
] as const;
export function makeRow(id:number,preset:string,qty='1'):LoadRow {
  const p=presets.find(x=>x.id===preset); if(!p)throw new RangeError('preset');
  return {id,name:p.id==='custom'?'':p.en,preset:p.id==='custom'?undefined:p.id,kind:p.kind,watts:p.watts,qty,surge:p.surge};
}
export function initialLoadState():LoadState {
  return {rows:['fan','led','ac','fridge','pc','pump'].map((p,i)=>makeRow(i+1,p,['4','8','1','1','2','0'][i])),nextId:7,margin:'15',startup:'single'};
}
export const asciiDigits=(s:string)=>s.replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
function parse(s:string,min:number,max:number,field:string,integer=false) {
  const t=asciiDigits(s).trim(); if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))throw new RangeError(field);
  const n=Number(t); if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isSafeInteger(n)))throw new RangeError(field); return n;
}
export function calculateLoadSizing(state:LoadState) {
  if(state.rows.length>100)throw new RangeError('rows');
  if(state.startup!=='single'&&state.startup!=='simultaneous')throw new RangeError('startup');
  const margin=parse(state.margin,0,100,'margin');
  const items:Appliance[]=state.rows.map(r=>{
    const quantity=parse(r.qty,0,10000,'qty',true);
    const watts=parse(r.watts,0,1e7,'watts');
    if(quantity>0&&(!r.name.trim()||watts<=0))throw new RangeError('appliance');
    const startupMultiplier=r.surge.trim()?parse(r.surge,1,30,'surge'):undefined;
    return {name:r.name,kind:r.kind,watts,quantity,startupMultiplier};
  });
  const s=summarizeLoads(items);
  const deviceCount=items.reduce((sum,x)=>sum+x.quantity,0);
  const extraW=state.startup==='single'?s.estimatedSingleStartupPeakW-s.totalW:items.reduce((sum,x)=>sum+x.watts*x.quantity*((x.startupMultiplier??1)-1),0);
  const peakW=s.totalW+extraW;
  const continuousRuleW=Math.max(s.totalW,2*s.totalsW.inductive,3*s.largestMotorW,5*s.totalsW['half-wave']);
  const continuousWithMarginW=continuousRuleW*(1+margin/100);
  const peakWithMarginW=peakW*(1+margin/100);
  const screeningW=Math.max(continuousWithMarginW,peakWithMarginW);
  const complete=s.totalW>0&&s.totalsW.unknown===0&&!s.missingSurge;
  const exampleClassKW=complete?[1,2,3,4,5,6,8,10,12,15,18,20,25,30,40,50].find(k=>k*1000+1e-7>=screeningW)??null:null;
  return {...s,deviceCount,extraW,peakW,continuousRuleW,continuousWithMarginW,peakWithMarginW,screeningW,exampleClassKW,complete,margin};
}
