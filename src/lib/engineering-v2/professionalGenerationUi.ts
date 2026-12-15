import { calculateScenario, scenarioFactors, type ScenarioInput, type GridArchitecture } from './professionalGeneration';
import type { GenerationLocale } from './normalGenerationUi';
const definitions=[
 ['referenceIrradiation','Unadjusted reference irradiation (kWh/m²/day)','ক্ষতি সমন্বয়ের আগের রেফারেন্স সৌর বিকিরণ (kWh/m²/day)',''],
 ['dustLossPct','Dust loss (%)','ধুলাবালির ক্ষতি (%)','5'],
 ['signedTiltDeg','Signed tilt (°): south + / north −','ঢালের কোণ (°): দক্ষিণ + / উত্তর −','23.5'],
 ['bifacialityPct','Bifaciality (%) — 0 for monofacial','বাইফেসিয়ালিটি (%) — মনোফেসিয়ালের জন্য ০','0'],
 ['rearIrradiancePct','Effective rear irradiation relative to front (%)','সামনের তুলনায় পেছনের কার্যকর বিকিরণ (%)','15'],
 ['temperatureLossPctPerC','Temperature loss magnitude (%/°C)','তাপমাত্রাজনিত ক্ষতির হার (%/°C)','0.29'],
 ['cellTempC','Cell temperature (°C)','সেলের তাপমাত্রা (°C)','65'],
 ['panelW','Panel rated power (W)','প্রতি প্যানেলের ক্ষমতা (W)','500'],
 ['panelsInSeries','Panels per identical series string','প্রতি সিরিজ স্ট্রিংয়ে প্যানেলের সংখ্যা','10'],
 ['panelVmpV','Panel Vmp (V)','প্যানেলের Vmp (V)','40'],
 ['oneWayM','One-way cable length (m)','তারের একদিকের দৈর্ঘ্য (m)','30'],
 ['crossSectionMm2','Cable cross-section (mm²)','তারের প্রস্থচ্ছেদ (mm²)','6'],
 ['inverterEfficiencyPct','Inverter efficiency (%)','ইনভার্টারের দক্ষতা (%)','97'],
 ['gridHours','Grid available hours per day','দিনে গ্রিড বিদ্যুৎ থাকার সময় (ঘণ্টা)','24'],
 ['daylightHours','Effective generating window (hours)','কার্যকর উৎপাদনের সময় (ঘণ্টা)','6'],
 ['daylightOutageHours','Outage during generating window (hours)','উৎপাদনের সময় গ্রিড বন্ধ (ঘণ্টা)','0'],
] as const;
type Key=typeof definitions[number][0];
export type ProState={values:Record<Key,string>;material:'copper'|'aluminum';architecture:GridArchitecture;acknowledge:boolean};
export const initialProState=():ProState=>({values:Object.fromEntries(definitions.map(d=>[d[0],d[3]])) as Record<Key,string>,material:'copper',architecture:'on-grid',acknowledge:false});
const tr=(l:GenerationLocale,en:string,bn:string)=>l==='bn'?bn:en;
const fieldLabel=(l:GenerationLocale,k:Key)=>{const d=definitions.find(x=>x[0]===k)!;return l==='bn'?d[2]:d[1];};
export function proFormMarkup(l:GenerationLocale){
 const f=(k:Key)=>`<label for="gv3-${k}">${fieldLabel(l,k)}<input id="gv3-${k}" type="text" inputmode="decimal" autocomplete="off" ${k==='referenceIrradiation'?'placeholder="'+tr(l,'e.g. 4.5','যেমন ৪.৫')+'"':''}></label>`;
 const section=(en:string,bn:string,keys:Key[],extra='')=>`<fieldset class="gv3Group"><legend>${tr(l,en,bn)}</legend><div class="labFields generationV2Fields">${keys.map(f).join('')}${extra}</div></fieldset>`;
 return `<section id="gv3Form" hidden><h3>${tr(l,'Professional generation — custom scenario','প্রফেশনাল উৎপাদন — নিজস্ব হিসাব')}</h3><p class="generationV2Note">${tr(l,'Location PVOUT remains a separate reference. Enter independent irradiation for an ideal south-facing 23.5° plane before electrical losses. Do not enter the location PVOUT factor here. All initial equipment values are illustrative.','অবস্থানভিত্তিক PVOUT আলাদা রেফারেন্স। বৈদ্যুতিক ক্ষতির আগের দক্ষিণমুখী ২৩.৫° আদর্শ তলের স্বাধীন সৌর বিকিরণ লিখুন। এখানে অবস্থানের PVOUT ফ্যাক্টর লিখবেন না। যন্ত্রের প্রাথমিক মানগুলো উদাহরণ।')}</p>
 ${section('1 · Reference and environmental factors','১ · রেফারেন্স ও পরিবেশগত ফ্যাক্টর',['referenceIrradiation','dustLossPct','signedTiltDeg','bifacialityPct','rearIrradiancePct','temperatureLossPctPerC','cellTempC'])}
 ${section('2 · DC string and inverter','২ · DC স্ট্রিং ও ইনভার্টার',['panelW','panelsInSeries','panelVmpV','oneWayM','crossSectionMm2','inverterEfficiencyPct'],`<label>${tr(l,'Cable material','তারের উপাদান')}<select id="gv3-material"><option value="copper">${tr(l,'Copper','তামা')}</option><option value="aluminum">${tr(l,'Aluminum','অ্যালুমিনিয়াম')}</option></select></label>`)}
 ${section('3 · Grid availability','৩ · গ্রিড প্রাপ্যতা',['gridHours','daylightHours','daylightOutageHours'],`<label>${tr(l,'System architecture','সিস্টেমের ধরন')}<select id="gv3-architecture"><option value="on-grid">${tr(l,'On-grid','অন-গ্রিড')}</option><option value="off-grid">${tr(l,'Off-grid','অফ-গ্রিড')}</option><option value="hybrid">${tr(l,'Hybrid','হাইব্রিড')}</option></select></label>`)}
 <p class="generationV2Note" id="gv3GridNote"></p><label class="gv3Ack"><input id="gv3-ack" type="checkbox"> <span>${tr(l,'I confirm the irradiation is independent of net PVOUT and understand these are simplified, unapproved planning assumptions.','আমি নিশ্চিত করছি বিকিরণের মানটি নেট PVOUT থেকে স্বাধীন এবং এগুলো সরলীকৃত, অননুমোদিত পরিকল্পনার অনুমান।')}</span></label><p class="toolDisclaimer" id="gv3Error" role="status"></p></section>`;
}
const factorNames=[['dust','Dust retention','ধুলার পর অবশিষ্ট'],['tilt','Tilt factor','ঢালের ফ্যাক্টর'],['bifacial','Bifacial multiplier','বাইফেসিয়াল গুণক'],['temperature','Temperature retention','তাপমাত্রার পর অবশিষ্ট'],['cable','Cable efficiency','তারের দক্ষতা'],['inverter','Inverter efficiency','ইনভার্টারের দক্ষতা'],['grid','Grid generation factor','গ্রিড উৎপাদন ফ্যাক্টর']] as const;
export function proResultMarkup(l:GenerationLocale){return `<section id="gv3Results" hidden class="gv3Results"><small>${tr(l,'CUSTOM SCENARIO — NOT SITE APPROVAL','নিজস্ব হিসাব — প্রকৌশল অনুমোদন নয়')}</small><strong id="gv3Daily">—</strong><div class="resultTiles"><div><small>${tr(l,'Monthly (30 days)','মাসিক (৩০ দিন)')}</small><b id="gv3Month">—</b></div><div><small>${tr(l,'Annual (365 days)','বার্ষিক (৩৬৫ দিন)')}</small><b id="gv3Year">—</b></div><div><small>${tr(l,'Combined multiplier','সম্মিলিত গুণক')}</small><b id="gv3Combined">—</b></div></div><dl class="gv3Factors">${factorNames.map(([k,en,bn])=>`<div><dt>${tr(l,en,bn)}</dt><dd id="gv3-factor-${k}">—</dd></div>`).join('')}<div><dt>${tr(l,'24-hour grid availability (information only)','২৪ ঘণ্টার গ্রিড প্রাপ্যতা (শুধু তথ্য)')}</dt><dd id="gv3Availability">—</dd></div><div><dt>${tr(l,'String voltage / operating current','স্ট্রিং ভোল্টেজ / কার্যকর কারেন্ট')}</dt><dd id="gv3String">—</dd></div><div><dt>${tr(l,'Estimated cable loss per string','প্রতি স্ট্রিংয়ে আনুমানিক তারের ক্ষতি')}</dt><dd id="gv3Cable">—</dd></div></dl><p class="generationV2Note">${tr(l,'Not a bankable yield model or electrical safety check. East/west orientations, shading, clipping, storage and curtailment are not modeled. Verify manufacturer limits and obtain engineering approval.','এটি চূড়ান্ত উৎপাদন মডেল বা বৈদ্যুতিক নিরাপত্তা যাচাই নয়। পূর্ব/পশ্চিম দিক, ছায়া, ক্লিপিং, স্টোরেজ ও উৎপাদন সীমাবদ্ধতা হিসাবে নেই। নির্মাতার সীমা যাচাই ও প্রকৌশল অনুমোদন প্রয়োজন।')}</p></section>`;}
const ascii=(s:string)=>s.replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim();
export function scenarioNumber(s:string){const a=ascii(s);return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(a)?Number(a):NaN;}
export function bindProfessional(root:HTMLElement,l:GenerationLocale,state:ProState,capacity:()=>number|null){
 const get=<T extends HTMLElement>(id:string)=>root.querySelector<T>('#gv3'+id)!;
 const inputs=definitions.map(([k])=>[k,get<HTMLInputElement>('-'+k)] as const);
 const material=get<HTMLSelectElement>('-material'),architecture=get<HTMLSelectElement>('-architecture'),ack=get<HTMLInputElement>('-ack');
 const digits=(s:string)=>l==='bn'?ascii(s).replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[Number(d)]):ascii(s);
 for(const [k,el] of inputs)el.value=digits(state.values[k]);material.value=state.material;architecture.value=state.architecture;ack.checked=state.acknowledge;
 const fmt=(n:number,d=2)=>n.toLocaleString(l==='bn'?'bn-BD':'en-US',{maximumFractionDigits:d});
 const set=(id:string,s:string)=>{const el=get(id);if(el.textContent!==s)el.textContent=s;};
 const update=()=>{
  for(const [k,el] of inputs)state.values[k]=el.value;
  state.material=material.value as ProState['material'];state.architecture=architecture.value as GridArchitecture;state.acknowledge=ack.checked;
  for(const k of ['daylightHours','daylightOutageHours'])get<HTMLInputElement>('-'+k).disabled=state.architecture!=='on-grid';
  set('GridNote',state.architecture==='on-grid'?tr(l,'On-grid: uses a uniform-output daylight outage approximation, not the 24-hour ratio.','অন-গ্রিড: উৎপাদনের সময় সমান উৎপাদন ধরে বিদ্যুৎ বিভ্রাটের অনুমান, ২৪ ঘণ্টার অনুপাত নয়।'):tr(l,'No automatic grid deduction for off-grid/hybrid. Battery limits and curtailment are not modeled.','অফ-গ্রিড/হাইব্রিডে স্বয়ংক্রিয় গ্রিড ক্ষতি নেই। ব্যাটারি সীমা ও উৎপাদন নিয়ন্ত্রণ হিসাবে নেই।'));
  for(const id of ['Daily','Month','Year','Combined','Availability','String','Cable',...factorNames.map(([k])=>'-factor-'+k)])set(id,'—');
  const n=(k:Key)=>scenarioNumber(state.values[k]);
  const x:ScenarioInput={capacityW:capacity()??NaN,referenceIrradiation:n('referenceIrradiation'),dustLossPct:n('dustLossPct'),signedTiltDeg:n('signedTiltDeg'),bifacialityPct:n('bifacialityPct'),rearIrradiancePct:n('rearIrradiancePct'),temperatureLossPctPerC:n('temperatureLossPctPerC'),cellTempC:n('cellTempC'),cable:{panelW:n('panelW'),panelsInSeries:n('panelsInSeries'),panelVmpV:n('panelVmpV'),oneWayM:n('oneWayM'),crossSectionMm2:n('crossSectionMm2'),material:state.material},inverterEfficiencyPct:n('inverterEfficiencyPct'),gridHours:n('gridHours'),architecture:state.architecture,daylightHours:n('daylightHours'),daylightOutageHours:n('daylightOutageHours'),acknowledge:state.acknowledge};
  try{const d=scenarioFactors(x);for(const [k] of factorNames)set('-factor-'+k,fmt(d.factors[k]*100)+'%');set('Availability',fmt(d.availability*100)+'%');set('String',`${fmt(d.cable.stringV)} V / ${fmt(d.cable.currentA)} A`);set('Cable',fmt(d.cable.lossW)+' W');
   if(!Number.isFinite(x.referenceIrradiation)||x.referenceIrradiation<=0||x.referenceIrradiation>12){set('Error',tr(l,'Enter independent reference irradiation (0.01–12 kWh/m²/day).','স্বাধীন রেফারেন্স বিকিরণ লিখুন (০.০১–১২ kWh/m²/day)।'));return;}
   const result=calculateScenario(x);if(result.status!=='DRAFT_SCENARIO'){set('Error',tr(l,'Confirm the draft assumptions to calculate the independent scenario.','স্বাধীন হিসাবের জন্য প্রাথমিক অনুমানগুলো নিশ্চিত করুন।'));return;}
   set('Daily',fmt(result.dailyKWh)+' kWh');set('Month',fmt(result.monthlyKWh)+' kWh');set('Year',fmt(result.annualKWh)+' kWh');set('Combined',fmt(result.combined*100)+'%');set('Error',tr(l,'Draft scenario only — engineering review required.','শুধু প্রাথমিক হিসাব — প্রকৌশল পর্যালোচনা প্রয়োজন।'));
  }catch(e){set('Error',e instanceof Error&&e.message==='strings'?tr(l,'Total capacity must equal a whole number of identical series strings.','মোট ক্ষমতা একই ধরনের পূর্ণসংখ্যক সিরিজ স্ট্রিংয়ের ক্ষমতার সমান হতে হবে।'):tr(l,'Check all inputs, cable parameters and grid/outage hours.','সব ইনপুট, তারের মান এবং গ্রিড/বিভ্রাটের সময় যাচাই করুন।'));}
 };
 const elements:HTMLElement[]=[...inputs.map(([,el])=>el),material,architecture,ack];for(const el of elements)el.addEventListener('input',update);return {update,cleanup:()=>{for(const el of elements)el.removeEventListener('input',update);}};
}
