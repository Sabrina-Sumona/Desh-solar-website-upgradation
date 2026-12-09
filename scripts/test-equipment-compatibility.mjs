import assert from 'node:assert/strict';
import { verifyEquipmentCompatibility } from '../src/lib/deshsolar/equipmentCompatibility.ts';
const evidence = (model) => ({manufacturer:'SYNTHETIC TEST ONLY', exactModel:model,
 officialDocumentUrl:'https://example.invalid/test-fixture-not-evidence', documentRevision:'TEST', reviewedOn:'2026-12-09', reviewedBy:'Synthetic fixture'});
const inv={kind:'inverter',productId:'test-inv',evidence:evidence('SYNTHETIC-INV'),phase:'single',continuousAcKw:5,surgeAcKw:9,
 batteryVoltageMinV:40,batteryVoltageMaxV:60,supportedChemistries:['LFP'],maximumBatteryChargeA:180,maximumBatteryDischargeA:180,
 maximumPvVocV:500,mpptVoltageMinV:100,mpptVoltageMaxV:450,maximumPvInputCurrentA:30,maximumPvShortCircuitCurrentA:35,
 maximumPvInputPowerW:6500};
const batt={kind:'battery',productId:'test-batt',evidence:evidence('SYNTHETIC-BATT'),chemistry:'LFP',nominalVoltageV:51.2,
 voltageMinV:44,voltageMaxV:58,usableEnergyKWh:4.6,continuousDischargeA:120,continuousChargeA:100,
 bmsProtocol:'SYNTHETIC-CAN',supportedInverterModels:['SYNTHETIC-INV']};
const panel={kind:'panel',productId:'test-panel',evidence:evidence('SYNTHETIC-PANEL'),ratedW:450,vocV:45,vmpV:37,
 iscA:12.7,impA:12.1,vocTempCoefficientPctPerC:-0.28};
const base={inverter:inv,battery:batt,panel,pvString:{panelsInSeries:7,parallelStrings:1,lowestDesignTemperatureC:5,highestCellTemperatureC:65},
 requiredPhase:'single',requiredContinuousAcKw:3,requiredSurgeAcKw:5,requiredUsableStorageKWh:4,batteryModulesParallel:1};
let count=0;
function test(name, patch, expectedStatus, matchingBlocker){
 const result=verifyEquipmentCompatibility({...base,...patch});
 assert.equal(result.status,expectedStatus, `${name}: ${JSON.stringify(result)}`);
 if(matchingBlocker) assert.ok(result.blockers.some(b=>b.includes(matchingBlocker)), `${name}: ${JSON.stringify(result.blockers)}`);
 console.log('PASS',name, result.status); count++;
}
test('unapproved pairing requires MPPT review',{},'REVIEW');
test('missing battery record', {battery:null}, 'REVIEW');
test('phase mismatch', {requiredPhase:'three'}, 'FAIL','phase mismatch');
test('battery voltage mismatch', {battery:{...batt,voltageMaxV:65}}, 'FAIL','Battery operating voltage');
test('battery model pairing mismatch', {battery:{...batt,supportedInverterModels:['OTHER-INV']}}, 'FAIL','pairing');
test('battery insufficient energy', {requiredUsableStorageKWh:12}, 'FAIL','Usable battery');
test('battery BMS current insufficient', {battery:{...batt,continuousDischargeA:30}}, 'FAIL','BMS');
test('cold PV voltage overload', {panel:{...panel,vocV:90}}, 'FAIL','Voc');
test('PV input current overload', {pvString:{...base.pvString,parallelStrings:3}}, 'FAIL','input current');
test('PV input power overload', {pvString:{...base.pvString,parallelStrings:3}}, 'FAIL','nameplate power');
test('missing evidence fails closed', {panel:{...panel,evidence:{...panel.evidence,officialDocumentUrl:''}}}, 'REVIEW');
test('missing PV string fails closed', {pvString:null}, 'REVIEW');
console.log(`ALL ${count} TESTS PASS (synthetic fixtures only)`);
