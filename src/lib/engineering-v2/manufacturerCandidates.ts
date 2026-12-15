// DESHSOLAR_PHASE72_DRAFT_MANUFACTURER_DATA — not the approved registry.
import {initialCompatibilityState,manualScreen,parseCompatibility,type State,type Field,type Check} from './compatibilityV2';
export type CandidateKind='panel'|'inverter'|'battery';
export type Candidate={kind:CandidateKind;productId:string;model:string;source:string;revision:string;values:Partial<Record<Field,string>>;note:string;phase?:'single'|'three';mpptImp?:number[];mpptIsc?:number[];mpptStrings?:number[];batteryMaxA?:number;surgeDurationSeconds?:number;nominalKWh?:number;nominalV?:number;dodPct?:number|null;chargeA?:number|null;dischargeA?:number|null;communication?:string|null;chemistry?:string};
export const candidates:readonly Candidate[] = [
  {
    "kind": "panel",
    "productId": "ext-jinko-solar-jkm615n-66hl4m-bdv-756d625a",
    "model": "Jinko JKM615N-66HL4M-BDV",
    "source": "https://www.jinkosolar.com/uploads/JKM600-625N-66HL4M-BDV-F1-CN.pdf",
    "revision": "F1 CN, p2",
    "values": {
      "panelW": "615",
      "voc": "48.88",
      "vmp": "40.6",
      "imp": "15.15",
      "isc": "16.02",
      "vocCoeff": "-0.25"
    },
    "note": "STC front-side ratings; verify exact nameplate, revision, bifacial current and operating conditions. Jinko screenshot retrieval failed; values from official extracted table."
  },
  {
    "kind": "panel",
    "productId": "jinko625",
    "model": "Jinko JKM625N-66HL4M-BDV",
    "source": "https://www.jinkosolar.com/uploads/JKM600-625N-66HL4M-BDV-F1-CN.pdf",
    "revision": "F1 CN, p2",
    "values": {
      "panelW": "625",
      "voc": "49.28",
      "vmp": "40.88",
      "imp": "15.29",
      "isc": "16.14",
      "vocCoeff": "-0.25"
    },
    "note": "STC front-side ratings; verify exact nameplate, revision, bifacial current and operating conditions. Jinko screenshot retrieval failed; values from official extracted table."
  },
  {
    "kind": "panel",
    "productId": "ext-longi-lr8-66hgd-610m-e14b50e9",
    "model": "LONGi LR8-66HGD-610M",
    "source": "https://static.longi.com/Hi_MO_7_LR_8_66_HGD_595_625_M_V3_2_EN_fcf4fbe47f.pdf",
    "revision": "20251028 V3.2, p2",
    "values": {
      "panelW": "610",
      "voc": "48.38",
      "vmp": "40.51",
      "imp": "15.06",
      "isc": "15.95",
      "vocCoeff": "-0.23"
    },
    "note": "STC front-side ratings; verify exact nameplate, revision, bifacial current and operating conditions."
  },
  {
    "kind": "panel",
    "productId": "ext-longi-lr8-66hgd-615m-84978356",
    "model": "LONGi LR8-66HGD-615M",
    "source": "https://static.longi.com/Hi_MO_7_LR_8_66_HGD_595_625_M_V3_2_EN_fcf4fbe47f.pdf",
    "revision": "20251028 V3.2, p2",
    "values": {
      "panelW": "615",
      "voc": "48.58",
      "vmp": "40.71",
      "imp": "15.11",
      "isc": "16",
      "vocCoeff": "-0.23"
    },
    "note": "STC front-side ratings; verify exact nameplate, revision, bifacial current and operating conditions."
  },
  {
    "kind": "panel",
    "productId": "ext-longi-lr5-54hth-430m-4d91b986",
    "model": "LONGi LR5-54HTH-430M",
    "source": "https://static.longi.com/L_Gi_LE_PM_T_PMD_059_F130_LR_5_54_HTH_420_440_M_30_30_and_15_Frame_Explorer_V19_4448f2931d.pdf",
    "revision": "20230926 V19, p2",
    "values": {
      "panelW": "430",
      "voc": "39.13",
      "vmp": "32.84",
      "imp": "13.1",
      "isc": "14.15",
      "vocCoeff": "-0.23"
    },
    "note": "STC front-side ratings; verify exact nameplate, revision, bifacial current and operating conditions."
  },
  {
    "kind": "inverter",
    "productId": "ext-deye-sun-3-6k-sg04lp1-eu-sm2-3ac03706",
    "model": "Deye SUN-3.6K-SG04LP1-EU-SM2",
    "source": "https://www.deyeinverter.com/product/hybrid-inverter-1/SUN3-3-6-5-6KSG04LP1EU-36kW-Single-Phase-2-MPPT-Hybrid-Inverter-LV-Battery-Supported-2346.html",
    "revision": "Manufacturer product table, accessed 2026-12-15",
    "values": {
      "maxVoc": "500",
      "mpptMin": "150",
      "mpptMax": "425",
      "maxImp": "36",
      "maxIsc": "54",
      "maxPvW": "5760",
      "invBatMin": "40",
      "invBatMax": "60",
      "continuous": "3.6",
      "surge": "7.2"
    },
    "phase": "single",
    "mpptImp": [
      18,
      18
    ],
    "mpptIsc": [
      27,
      27
    ],
    "mpptStrings": [
      1,
      1
    ],
    "batteryMaxA": 90,
    "surgeDurationSeconds": 10,
    "note": "PV input power (not access power); current limits are sum of tracker ratings. Surge is off-grid for 10 s only. Mapping and BMS require review."
  },
  {
    "kind": "inverter",
    "productId": "ext-deye-sun-5k-sg04lp1-eu-sm2-e05cd461",
    "model": "Deye SUN-5K-SG04LP1-EU-SM2",
    "source": "https://www.deyeinverter.com/product/hybrid-inverter-1/SUN3-3-6-5-6KSG04LP1EU-36kW-Single-Phase-2-MPPT-Hybrid-Inverter-LV-Battery-Supported-2346.html",
    "revision": "Manufacturer product table, accessed 2026-12-15",
    "values": {
      "maxVoc": "500",
      "mpptMin": "150",
      "mpptMax": "425",
      "maxImp": "36",
      "maxIsc": "54",
      "maxPvW": "8000",
      "invBatMin": "40",
      "invBatMax": "60",
      "continuous": "5",
      "surge": "10"
    },
    "phase": "single",
    "mpptImp": [
      18,
      18
    ],
    "mpptIsc": [
      27,
      27
    ],
    "mpptStrings": [
      1,
      1
    ],
    "batteryMaxA": 120,
    "surgeDurationSeconds": 10,
    "note": "PV input power (not access power); current limits are sum of tracker ratings. Surge is off-grid for 10 s only. Mapping and BMS require review."
  },
  {
    "kind": "inverter",
    "productId": "ext-deye-sun-6k-sg04lp1-eu-sm2-f48ff387",
    "model": "Deye SUN-6K-SG04LP1-EU-SM2",
    "source": "https://www.deyeinverter.com/product/hybrid-inverter-1/SUN3-3-6-5-6KSG04LP1EU-36kW-Single-Phase-2-MPPT-Hybrid-Inverter-LV-Battery-Supported-2346.html",
    "revision": "Manufacturer product table, accessed 2026-12-15",
    "values": {
      "maxVoc": "500",
      "mpptMin": "150",
      "mpptMax": "425",
      "maxImp": "36",
      "maxIsc": "54",
      "maxPvW": "9600",
      "invBatMin": "40",
      "invBatMax": "60",
      "continuous": "6",
      "surge": "12"
    },
    "phase": "single",
    "mpptImp": [
      18,
      18
    ],
    "mpptIsc": [
      27,
      27
    ],
    "mpptStrings": [
      1,
      1
    ],
    "batteryMaxA": 135,
    "surgeDurationSeconds": 10,
    "note": "PV input power (not access power); current limits are sum of tracker ratings. Surge is off-grid for 10 s only. Mapping and BMS require review."
  },
  {
    "kind": "inverter",
    "productId": "ext-deye-sun-8k-sg04lp3-eu-8fbae963",
    "model": "Deye SUN-8K-SG04LP3-EU",
    "source": "https://www.deyeinverter.com/deyeinverter/2026/04/25/BDatasheetSUN-5-12K-SG04LP320260424en-4jti.pdf",
    "revision": "20260424, p2",
    "values": {
      "maxVoc": "800",
      "mpptMin": "200",
      "mpptMax": "650",
      "maxImp": "26",
      "maxIsc": "34",
      "maxPvW": "12000",
      "invBatMin": "40",
      "invBatMax": "60",
      "continuous": "8",
      "surge": "16"
    },
    "phase": "three",
    "mpptImp": [
      13,
      13
    ],
    "mpptIsc": [
      17,
      17
    ],
    "mpptStrings": [
      1,
      1
    ],
    "batteryMaxA": 190,
    "surgeDurationSeconds": 10,
    "note": "PV input power (not access power); current limits are sum of tracker ratings. Surge is off-grid for 10 s only. Mapping and BMS require review."
  },
  {
    "kind": "inverter",
    "productId": "ext-deye-sun-12k-sg04lp3-eu-6d85b81a",
    "model": "Deye SUN-12K-SG04LP3-EU",
    "source": "https://www.deyeinverter.com/deyeinverter/2026/04/25/BDatasheetSUN-5-12K-SG04LP320260424en-4jti.pdf",
    "revision": "20260424, p2",
    "values": {
      "maxVoc": "800",
      "mpptMin": "200",
      "mpptMax": "650",
      "maxImp": "39",
      "maxIsc": "51",
      "maxPvW": "18000",
      "invBatMin": "40",
      "invBatMax": "60",
      "continuous": "12",
      "surge": "24"
    },
    "phase": "three",
    "mpptImp": [
      26,
      13
    ],
    "mpptIsc": [
      34,
      17
    ],
    "mpptStrings": [
      2,
      1
    ],
    "batteryMaxA": 240,
    "surgeDurationSeconds": 10,
    "note": "PV input power (not access power); current limits are sum of tracker ratings. Surge is off-grid for 10 s only. Mapping and BMS require review."
  },
  {
    "kind": "battery",
    "productId": "ext-deye-se-f5-l-6aa6ecfc",
    "model": "Deye SE-F5-L",
    "source": "https://deyeess.com/wp-content/uploads/2025/12/Deye-ESS-User-Manual-SE-F5-EUEN-V09-_20250926.pdf",
    "revision": "V09 20250926, model versions + technical table",
    "values": {
      "batteryMin": "44.8",
      "batteryMax": "57.6"
    },
    "nominalKWh": 5.12,
    "nominalV": 51.2,
    "dodPct": 80,
    "chargeA": 100,
    "dischargeA": 120,
    "communication": "CAN2.0, RS485",
    "chemistry": "LFP",
    "note": "Exact model and firmware pairing pending; recommended DoD is not certified usable energy. Missing ratings remain unknown."
  },
  {
    "kind": "battery",
    "productId": "ext-deye-se-f5-c-a789a10e",
    "model": "Deye SE-F5-C",
    "source": "https://deyeess.com/wp-content/uploads/2025/12/Deye-ESS-User-Manual-SE-F5-EUEN-V09-_20250926.pdf",
    "revision": "V09 20250926, model versions + technical table",
    "values": {
      "batteryMin": "44.8",
      "batteryMax": "57.6"
    },
    "nominalKWh": 5.12,
    "nominalV": 51.2,
    "dodPct": 80,
    "chargeA": 100,
    "dischargeA": 120,
    "communication": "CAN2.0, RS485",
    "chemistry": "LFP",
    "note": "Exact model and firmware pairing pending; recommended DoD is not certified usable energy. Missing ratings remain unknown."
  },
  {
    "kind": "battery",
    "productId": "ext-deye-se-f5-c25f7c5b",
    "model": "Deye SE-F5 Plus-C",
    "source": "https://deyeess.com/wp-content/uploads/2025/12/Deye-ESS-User-Manual-SE-F5-Plus-EUEN-V09_20250926.pdf",
    "revision": "V09 20250926, model versions + technical table",
    "values": {
      "batteryMin": "44.8",
      "batteryMax": "57.6"
    },
    "nominalKWh": 5.12,
    "nominalV": 51.2,
    "dodPct": 90,
    "chargeA": 100,
    "dischargeA": 120,
    "communication": "CAN2.0, RS485",
    "chemistry": "LFP",
    "note": "Exact model and firmware pairing pending; recommended DoD is not certified usable energy. Missing ratings remain unknown."
  },
  {
    "kind": "battery",
    "productId": "ext-deye-se-f16-c-e8ed4b8c",
    "model": "Deye SE-F16-C",
    "source": "https://deye.com/wp-content/uploads/2026/09/deye-ess-user-manual-se-f16-euende-v04_20260917.pdf",
    "revision": "V04 20260917, pp8,40",
    "values": {
      "batteryMin": "44.8",
      "batteryMax": "57.6"
    },
    "nominalKWh": 16,
    "nominalV": 51.2,
    "dodPct": 90,
    "chargeA": 160,
    "dischargeA": 230,
    "communication": "CAN2.0, RS485",
    "chemistry": "LFP",
    "note": "Exact model and firmware pairing pending; recommended DoD is not certified usable energy. Missing ratings remain unknown."
  },
  {
    "kind": "battery",
    "productId": "ext-deye-se-g5-1-a461df70",
    "model": "Deye SE-G5.1",
    "source": "https://deye.com/product/se-g5-1/",
    "revision": "Manufacturer product table, accessed 2026-12-15",
    "values": {
      "batteryMin": "44.8",
      "batteryMax": "57.6"
    },
    "nominalKWh": 5.12,
    "nominalV": 51.2,
    "dodPct": null,
    "chargeA": null,
    "dischargeA": 50,
    "communication": null,
    "chemistry": "LFP",
    "note": "Partial source data: nominal energy and continuous discharge only; usable energy, charge current, pairing and protocol not established."
  }
];
export const draftPrefix='draft:';
export const candidateFor=(kind:CandidateKind,id:string)=>candidates.find(x=>x.kind===kind&&draftPrefix+x.productId===id);
export const candidatesFor=(kind:CandidateKind)=>candidates.filter(x=>x.kind===kind);
export const hasDraft=(s:State)=>Object.values(s.ids).some(id=>id.startsWith(draftPrefix));
export function draftScreen(s:State){
 const selected=(['panel','inverter','battery'] as const).map(k=>candidateFor(k,s.ids[k]));
 // Never mix a reviewed model and unreviewed candidate in this screening path.
 if((['panel','inverter','battery'] as const).some((k,i)=>s.ids[k]&&!selected[i]))return {status:'REVIEW' as const,checks:[{code:'mixedModels',status:'review'} as Check],selected};
 const d=initialCompatibilityState();
 for(const k of ['series','parallel','cold','hot','load','peak','storage','modules'] as const)d.values[k]=s.values[k];
 d.classes.requiredPhase=s.classes.requiredPhase;
 for(const c of selected)if(c)Object.assign(d.values,c.values);
 const [panel,inverter,battery]=selected;
 if(inverter?.phase)d.classes.phase=inverter.phase;
 if(battery)d.classes.batteryClass='low';
 const r=manualScreen(d),checks:Check[]=[...r.checks];
 const check=(code:string,actual:number|undefined,limit:number|undefined,unit:string)=>checks.push({code,actual,limit,unit,status:actual===undefined||limit===undefined?'review':actual>limit+1e-8?'fail':'pass'});
 const parallel=parseCompatibility(d.values.parallel,'parallel'), modules=parseCompatibility(d.values.modules,'modules'), storage=parseCompatibility(d.values.storage,'storage');
 if(inverter&&panel){
  // Necessary upper bounds only; actual allocation and bifacial gain remain unverified.
  check('trackerImp',Number(panel.values.imp),Math.max(...(inverter.mpptImp??[0])),'A');
  check('trackerIsc',Number(panel.values.isc),Math.max(...(inverter.mpptIsc??[0])),'A');
  check('trackerStrings',parallel,inverter.mpptStrings?.reduce((a,b)=>a+b,0),'');
 }
 // Nominal DC energy is only an upper-bound screen, not a usable capacity claim.
 check('storageCeiling',storage,battery?.nominalKWh!==undefined&&modules!==undefined?battery.nominalKWh*modules:undefined,'kWh');
 checks.push({code:'draftPending',status:'review'});
 return {status:checks.some(x=>x.status==='fail')?'FAIL' as const:'REVIEW' as const,checks,selected};
}
