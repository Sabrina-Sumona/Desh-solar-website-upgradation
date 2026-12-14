'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
let ts;try{ts=require(path.join(root,'node_modules/typescript'));}catch{throw new Error('Run npm install first: local TypeScript compiler not found.');}
const Module=require('node:module');
require.extensions['.ts']=(module,filename)=>{
 const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 module._compile(code,filename);
};
const {localizeCatalogUiText,localizeCatalogUiTitle}=require(path.join(root,'src/lib/i18n/catalogUiLocalization.ts'));
const cases=[
 ['label','Portable Storage','বহনযোগ্য শক্তি সংরক্ষণ'],
 ['label','Portable Backup','বহনযোগ্য ব্যাকআপ'],
 ['label','Outdoor / Emergency','বাইরের ব্যবহার / জরুরি পরিস্থিতি'],
 ['label','Mobile Power','চলমান অবস্থায় বিদ্যুৎ'],
 ['label','Output, runtime and charging.','আউটপুট, ব্যাকআপ সময় ও চার্জিং।'],
 ['label','Confirm current manufacturer / Desh Solar warranty','প্রস্তুতকারক / দেশ সোলারের বর্তমান ওয়ারেন্টি নিশ্চিত করুন'],
 ['label','Portable Backup · Outdoor / Emergency · Mobile Power','বহনযোগ্য ব্যাকআপ · বাইরের ব্যবহার / জরুরি পরিস্থিতি · চলমান অবস্থায় বিদ্যুৎ'],
 ['label','CATALOGUE RATING','ক্যাটালগে উল্লেখিত ক্ষমতা'],
 ['label','1000W / 2kWh','১০০০W / ২kWh'],
 ['title','EcoFlow 45W Portable Solar Panel','EcoFlow ৪৫W পোর্টেবল সোলার প্যানেল'],
 ['title','Vestwood Power 1000W 2kWh Portable Power Station','Vestwood Power ১০০০W ২kWh বহনযোগ্য পাওয়ার স্টেশন'],
];let checks=0;
for(const [type,en,bn] of cases){let fn=type==='title'?localizeCatalogUiTitle:localizeCatalogUiText;assert.equal(fn(en,'en'),en);assert.equal(fn(en,'bn'),bn);checks+=2;}
// Models that combine letters and numbers must not be reformatted.
assert.equal(localizeCatalogUiTitle('LVTS-64314 Portable Power Station','bn'),'LVTS-64314 বহনযোগ্য পাওয়ার স্টেশন');checks++;
const paths=['src/components/i18n/LocalizedProductText.tsx','src/components/i18n/PackageDetailDisplay.tsx','src/components/products/ProductsCatalog.tsx'];for(const p of paths){assert.ok(fs.readFileSync(path.join(root,p),'utf8').includes('localizeCatalogUi'),'Renderer not connected: '+p);checks++;}
console.log(`PASS ${checks} central localization assertions`);
