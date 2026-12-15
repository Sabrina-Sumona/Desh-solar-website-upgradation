import { normalGeneration } from './calculations';
import { initialProState, proFormMarkup, proResultMarkup, bindProfessional, type ProState } from './professionalGenerationUi';
import { solarLocations, solarLocationMetadata, type SolarLocation } from './locationRegistry';
export type GenerationLocale = 'en' | 'bn';
export type GenerationState = { capacity: string; unit: 'W' | 'kWp'; districtId: string; areaId: string; mode?: 'normal' | 'professional'; pro?: ProState };
export const initialGenerationState = (): GenerationState => ({ capacity: '5000', unit: 'W', districtId: '', areaId: '' });
const districts = solarLocations.filter(r => r.level === 2);
const byId = new Map(solarLocations.map(r => [r.id, r]));
export const areasFor = (id: string) => solarLocations.filter(r => r.level === 3 && r.parentId === id);
export function resolveLocation(districtId: string, areaId: string): SolarLocation | null {
  const d = byId.get(districtId);
  if (!d || d.level !== 2) return null;
  if (!areaId) return d;
  const a = byId.get(areaId);
  return a?.level === 3 && a.parentId === d.id ? a : null;
}
export function parseCapacity(value: string, unit: 'W' | 'kWp') {
  const ascii = value.trim().replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(ascii) || (unit !== 'W' && unit !== 'kWp')) return null;
  const w = Number(ascii) * (unit === 'kWp' ? 1000 : 1);
  return Number.isFinite(w) && w > 0 && w <= 1e9 ? w : null;
}
export function calculateLocationGeneration(state: GenerationState) {
  const location = resolveLocation(state.districtId, state.areaId);
  const capacityW = parseCapacity(state.capacity, state.unit);
  if (!location || capacityW === null) return null;
  const district = byId.get(state.districtId)!;
  const estimate = normalGeneration(capacityW, {district:district.nameEn, upazila:location.level === 3 ? location.nameEn : '', kWhPerKWpDay:location.factor, source:solarLocationMetadata.source, status:'data-validated', baseline:'net-pv-output'});
  return { location, capacityW, ...estimate };
}
const esc = (s: string) => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const label = (r: SolarLocation,l:GenerationLocale) => l === 'bn' ? r.nameBn ?? r.nameEn : r.nameEn;
const opts = (rows: readonly SolarLocation[],locale:GenerationLocale) => [...rows].sort((a,b)=>label(a,locale).localeCompare(label(b,locale),locale==='bn'?'bn-BD':'en')).map(r=>`<option value="${esc(r.id)}">${esc(label(r,locale))}</option>`).join('');
const words = (l:GenerationLocale) => l==='bn' ? {
  normal:'সাধারণ মোড', pro:'প্রফেশনাল মোড', title:'অবস্থান অনুযায়ী সৌরবিদ্যুৎ উৎপাদন হিসাব করুন।', cap:'সোলার প্যানেলের মোট ক্ষমতা', unit:'ক্ষমতার একক', district:'জেলা', select:'জেলা নির্বাচন করুন', area:'উপজেলা / সিটি কর্পোরেশন', average:'পুরো জেলার গড়', factor:'অবস্থানভিত্তিক জেনারেশন ফ্যাক্টর', daily:'আনুমানিক দৈনিক উৎপাদন', monthly:'মাসিক (৩০ দিন)', annual:'বার্ষিক (৩৬৫ দিন)', size:'সোলার ক্ষমতা', invalid:'সঠিক ক্ষমতা এবং অবস্থান নির্বাচন করুন।', noLocation:'উৎপাদন হিসাবের জন্য জেলা নির্বাচন করুন।', valid:'নির্বাচিত এলাকার দীর্ঘমেয়াদি গড়', note:'১৯৯৯–২০১৮ সালের তথ্যের ভিত্তিতে প্রাথমিক অনুমান। নির্দিষ্ট ছাদের প্রকৃত উৎপাদনের নিশ্চয়তা নয়। এই হিসাবে রেফারেন্স সিস্টেমের ক্ষতি অন্তর্ভুক্ত আছে।', review:'প্রাথমিক সংস্করণ — প্রকৌশল অনুমোদন বাকি। উপজেলা ও সিটি কর্পোরেশনের নাম উৎসের ইংরেজি বানানে দেখানো হয়েছে।', source:'উৎস: Global Solar Atlas 2.0, © 2019 Solargis, ESMAP ও World Bank।', bound:'প্রশাসনিক সীমানা: BGD ADM2/ADM3, ২০২৩।'
} : {normal:'Normal Mode',pro:'Professional Mode',title:'Estimate solar generation by location.',cap:'Total solar panel capacity',unit:'Capacity unit',district:'District',select:'Select district',area:'Upazila / City corporation',average:'District average',factor:'Location generation factor',daily:'ESTIMATED DAILY GENERATION',monthly:'Monthly (30 days)',annual:'Annual (365 days)',size:'PV capacity',invalid:'Enter a valid capacity and location.',noLocation:'Select a district to calculate generation.',valid:'Long-term average for the selected area',note:'Preliminary estimate based on 1999–2018 data. Not a guarantee of rooftop output. Reference-system losses are already included.',review:'Preview — engineering approval pending.',source:'Source: Global Solar Atlas 2.0, © 2019 Solargis, funded by ESMAP, administered by the World Bank.',bound:'Administrative boundaries: BGD ADM2/ADM3, 2023.'};
export function generationMarkup(locale:GenerationLocale) {
  const w=words(locale);
  return `<article class="toolPanel active" data-panel="generation" data-generation-v2="true">
  <div class="toolForm"><div class="generationV2Modes"><button type="button" id="gv3NormalMode" class="generationV2Selected" aria-pressed="true">${w.normal}</button><button type="button" id="gv3ProMode" aria-pressed="false">${w.pro}</button></div><h3>${w.title}</h3>
  <div class="labFields generationV2Fields">
    <label for="gv2Capacity">${w.cap}<input id="gv2Capacity" type="text" inputmode="decimal" autocomplete="off" value="5000" /></label>
    <label for="gv2Unit">${w.unit}<select id="gv2Unit"><option value="W">W</option><option value="kWp">kWp</option></select></label>
    <label for="gv2District">${w.district}<select id="gv2District"><option value="">${w.select}</option>${opts(districts,locale)}</select></label>
    <label for="gv2Area">${w.area}<select id="gv2Area" disabled><option value="">${w.average}</option></select></label>
  </div><p class="generationV2Factor">${w.factor}: <strong id="gv2Factor">—</strong> <small>kWh/kWp/day</small></p>
  <p id="gv2Message" class="toolDisclaimer" role="status">${w.noLocation}</p><p class="toolDisclaimer">${w.review}</p>${proFormMarkup(locale)}</div>
  <div class="toolResult"><div id="gv3ReferenceLabel" hidden class="gv3ReferenceLabel">${locale==='bn'?'আলাদা অবস্থানভিত্তিক রেফারেন্স':'SEPARATE LOCATION REFERENCE'}</div><small>${w.daily}</small><strong id="gv2Daily" aria-live="polite">—</strong>
  <div class="resultTiles"><div><small>${w.monthly}</small><b id="gv2Month">—</b></div><div><small>${w.annual}</small><b id="gv2Year">—</b></div><div><small>${w.size}</small><b id="gv2Size">—</b></div></div>
  <p class="generationV2Note">${w.note}</p><p class="generationV2Source"><a href="https://globalsolaratlas.info/" target="_blank" rel="noopener noreferrer">${w.source}</a> <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a><br><a href="https://data.humdata.org/dataset/cod-ab-bgd" target="_blank" rel="noopener noreferrer">${w.bound}</a></p>${proResultMarkup(locale)}</div></article>`;
}
export function bindNormalGeneration(root:HTMLElement,locale:GenerationLocale,state:GenerationState):()=>void {
  const panel=root.querySelector<HTMLElement>('[data-generation-v2]');
  if(!panel) throw new Error('Generation V2 panel missing');
  const capacity=panel.querySelector<HTMLInputElement>('#gv2Capacity')!;
  const unit=panel.querySelector<HTMLSelectElement>('#gv2Unit')!;
  const district=panel.querySelector<HTMLSelectElement>('#gv2District')!;
  const area=panel.querySelector<HTMLSelectElement>('#gv2Area')!;
  const w=words(locale);
  const fmt=(v:number,d=2)=>v.toLocaleString(locale==='bn'?'bn-BD':'en-US',{maximumFractionDigits:d});
  const set=(id:string,value:string)=>{const el=panel.querySelector<HTMLElement>('#'+id)!;if(el.textContent!==value)el.textContent=value;};
  const updateAreas=()=>{area.innerHTML=`<option value="">${w.average}</option>${opts(areasFor(district.value),locale)}`;area.disabled=!district.value;area.value=state.areaId; if(area.value!==state.areaId){state.areaId='';area.value='';}};
  const displayDigits=(s:string)=>locale==='bn'?s.replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[Number(d)]):s.replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  capacity.value=displayDigits(state.capacity);unit.value=state.unit;district.value=state.districtId;updateAreas();
  state.pro ??= initialProState();
  const pro=bindProfessional(panel,locale,state.pro,()=>parseCapacity(capacity.value,unit.value as GenerationState['unit']));
  const normalMode=panel.querySelector<HTMLButtonElement>('#gv3NormalMode')!;
  const proMode=panel.querySelector<HTMLButtonElement>('#gv3ProMode')!;
  const setMode=(mode: 'normal' | 'professional')=>{state.mode=mode;const advanced=mode==='professional';for(const id of ['gv3Form','gv3Results','gv3ReferenceLabel'])panel.querySelector<HTMLElement>('#'+id)!.hidden=!advanced;normalMode.classList.toggle('generationV2Selected',!advanced);proMode.classList.toggle('generationV2Selected',advanced);normalMode.setAttribute('aria-pressed',String(!advanced));proMode.setAttribute('aria-pressed',String(advanced));if(advanced)pro.update();};
  const goNormal=()=>setMode('normal');const goPro=()=>setMode('professional');normalMode.addEventListener('click',goNormal);proMode.addEventListener('click',goPro);
  const update=()=>{
    state.capacity=capacity.value;state.unit=unit.value as GenerationState['unit'];state.districtId=district.value;state.areaId=area.value;
    const location=resolveLocation(state.districtId,state.areaId);const result=calculateLocationGeneration(state);
    set('gv2Factor',location?fmt(location.factor,4):'—');
    set('gv2Message',!location?w.noLocation:result?w.valid:w.invalid);
    capacity.setAttribute('aria-invalid',String(parseCapacity(state.capacity,state.unit)===null));
    set('gv2Daily',result?`${fmt(result.dailyKWh)} kWh`:'—');set('gv2Month',result?`${fmt(result.monthlyKWh30Days)} kWh`:'—');set('gv2Year',result?`${fmt(result.annualKWh365Days)} kWh`:'—');set('gv2Size',result?`${fmt(result.capacityW/1000,3)} kWp`:'—');
    if(state.mode==='professional')pro.update();
  };
  const districtChanged=()=>{state.areaId='';updateAreas();update();};
  const unitChanged=()=>{const prior=parseCapacity(capacity.value,state.unit);if(prior!==null)capacity.value=displayDigits(String(prior/(unit.value==='kWp'?1000:1)));update();};
  capacity.addEventListener('input',update);unit.addEventListener('change',unitChanged);district.addEventListener('change',districtChanged);area.addEventListener('change',update);update();setMode(state.mode??'normal');
  return ()=>{pro.cleanup();normalMode.removeEventListener('click',goNormal);proMode.removeEventListener('click',goPro);capacity.removeEventListener('input',update);unit.removeEventListener('change',unitChanged);district.removeEventListener('change',districtChanged);area.removeEventListener('change',update);};
}
