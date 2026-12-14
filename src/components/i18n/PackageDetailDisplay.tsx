"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

import { localizeCatalogUiText } from "@/lib/i18n/catalogUiLocalization";

const translations: Record<string,string> = {
  // DESHSOLAR_PLANNING_SENTENCES_V2
  "Use panel wattage as one part of array design; roof geometry, string voltage and inverter MPPT limits still determine the final layout.": "সোলার প্যানেলের ক্ষমতা সম্পূর্ণ পরিকল্পনার একটি অংশ মাত্র। চূড়ান্ত প্যানেল বিন্যাস নির্ধারণে ছাদের আকৃতি, স্ট্রিং ভোল্টেজ এবং ইনভার্টারের MPPT সীমাও বিবেচনা করতে হবে।",
  "Use panel wattage as one part of array design. Roof geometry, string voltage and inverter MPPT limits still determine the final layout.": "সোলার প্যানেলের ক্ষমতা সম্পূর্ণ পরিকল্পনার একটি অংশ মাত্র। চূড়ান্ত প্যানেল বিন্যাস নির্ধারণে ছাদের আকৃতি, স্ট্রিং ভোল্টেজ এবং ইনভার্টারের MPPT সীমাও বিবেচনা করতে হবে।",
  "SOLAR PANEL TECHNICAL VIEW": "সোলার প্যানেলের কারিগরি বিবরণ",
  "Generation details that matter.": "বিদ্যুৎ উৎপাদনের গুরুত্বপূর্ণ তথ্য।",
  "This view keeps verified catalogue facts separate from the model-specific electrical values that should be confirmed from the final datasheet.": "এখানে যাচাইকৃত ক্যাটালগের তথ্য আলাদা দেখানো হয়েছে। মডেলভিত্তিক বৈদ্যুতিক তথ্য চূড়ান্ত ডেটাশিট থেকে নিশ্চিত করুন।",
  "RATED MODULE OUTPUT": "প্যানেলের নির্ধারিত ক্ষমতা",
  "PANEL FORMAT": "প্যানেলের ধরন",
  "PHYSICAL DIMENSIONS": "প্যানেলের মাপ",
  "FOLDED DIMENSIONS": "ভাঁজ করা অবস্থায় মাপ",
  "PANEL FACE AREA": "প্যানেলের পৃষ্ঠতল",
  "WEIGHT": "ওজন",
  "MODEL REFERENCE": "মডেল রেফারেন্স",
  "PRIMARY APPLICATION": "প্রধান ব্যবহার",
  "SYSTEM ROLE": "সিস্টেমে ভূমিকা",
  "BRAND": "ব্র্যান্ড",
  "WARRANTY REFERENCE": "ওয়ারেন্টির তথ্য",
  "Catalogue rating": "ক্যাটালগে উল্লেখিত ক্ষমতা",
  "Portable Solar Panel": "বহনযোগ্য সোলার প্যানেল",
  "Fixed PV Module": "স্থায়ী PV মডিউল",
  "Derived from catalogue naming": "ক্যাটালগে দেওয়া নাম থেকে নির্ধারিত",
  "Length × width × thickness": "দৈর্ঘ্য × প্রস্থ × পুরুত্ব",
  "Exact listed model / datasheet required": "নির্দিষ্ট মডেলের ডেটাশিট প্রয়োজন",
  "Transport / storage size": "পরিবহন / সংরক্ষণের মাপ",
  "Calculated from length × width": "দৈর্ঘ্য × প্রস্থ থেকে হিসাব করা",
  "Confirm exact model": "সঠিক মডেল নিশ্চিত করুন",
  "Used for the physical-size reference": "পণ্যের মাপের রেফারেন্স হিসেবে ব্যবহৃত",
  "Portable · Compact PV · Outdoor": "বহনযোগ্য · ছোট PV · বহিরাঙ্গন",
  "Confirm from the exact panel datasheet": "নির্দিষ্ট প্যানেলের ডেটাশিট থেকে নিশ্চিত করুন",
  "Module efficiency and cell technology": "মডিউলের দক্ষতা ও সেলের প্রযুক্তি",
  "Voc, Vmp, Isc and Imp electrical ratings": "Voc, Vmp, Isc ও Imp-এর বৈদ্যুতিক মান",
  "Mounting-hole spacing, clamp zones and mechanical-load limits": "মাউন্টিং ছিদ্রের দূরত্ব, ক্ল্যাম্পের স্থান ও যান্ত্রিক লোডের সীমা",
  "Connector type and cable specification": "কানেক্টরের ধরন ও কেবলের বিবরণ",
  "Temperature coefficients and operating limits": "তাপমাত্রা সহগ ও কার্যপরিচালনার সীমা",
  "Product and performance warranty terms": "পণ্য ও কার্যক্ষমতার ওয়ারেন্টির শর্ত",
  "COMPLETE SYSTEM TECHNICAL VIEW": "সম্পূর্ণ সিস্টেমের কারিগরি বিবরণ",
  "Treat the package as one engineered system.": "সম্পূর্ণ প্যাকেজকে একটি সমন্বিত প্রকৌশল ব্যবস্থা হিসেবে বিবেচনা করুন।",
  "A complete solar package should be reviewed as a bill of materials, not as one isolated product. The exact component models and quantities must be confirmed before purchase and installation.": "সম্পূর্ণ সোলার প্যাকেজের সব উপকরণের তালিকা একসঙ্গে যাচাই করুন। কেনা ও স্থাপনের আগে প্রতিটি যন্ত্রাংশের সঠিক মডেল এবং পরিমাণ নিশ্চিত করতে হবে।",
  "SYSTEM RATING": "সিস্টেমের ক্ষমতা",
  "PACKAGE TYPE": "প্যাকেজের ধরন",
  "ENERGY PATH": "বিদ্যুৎ প্রবাহের ধাপ",
  "PACKAGE BRAND": "প্যাকেজের ব্র্যান্ড",
  "Catalogue package rating": "ক্যাটালগে উল্লেখিত প্যাকেজের ক্ষমতা",
  "Generation → Conversion → Storage / Loads": "উৎপাদন → রূপান্তর → সংরক্ষণ / ব্যবহার",
  "Off-Grid Solar System": "অফ-গ্রিড সোলার সিস্টেম",
  "Industrial · Commercial · Large Backup": "শিল্প · বাণিজ্যিক · দীর্ঘ ব্যাকআপ",
  "Industrial / Commercial / Large Backup": "শিল্প / বাণিজ্যিক / দীর্ঘ ব্যাকআপ",
  "Industrial": "শিল্প",
  "Commercial": "বাণিজ্যিক",
  "Large Backup": "দীর্ঘ ব্যাকআপ",
  "Business": "ব্যবসা",
  "Backup": "ব্যাকআপ",
  "Combo Package": "কম্বো প্যাকেজ",
  "See current listing": "বর্তমান তালিকা দেখুন",
  "VERIFY": "যাচাই করুন",
  "Confirm the final package bill of materials": "প্যাকেজের চূড়ান্ত উপকরণ তালিকা নিশ্চিত করুন",
  "Solar-panel model, wattage and total panel quantity": "সোলার প্যানেলের মডেল, ক্ষমতা ও মোট সংখ্যা",
  "Inverter model, rating and operating architecture": "ইনভার্টারের মডেল, রেটিং ও কার্যপদ্ধতি",
  "Battery model, voltage, capacity and total storage": "ব্যাটারির মডেল, ভোল্টেজ, ক্ষমতা ও মোট সংরক্ষণক্ষমতা",
  "Mounting structure, DC / AC protection and earthing": "মাউন্টিং কাঠামো, DC / AC সুরক্ষা ও আর্থিং",
  "Cable sizes, connectors and installation accessories": "কেবলের মাপ, কানেক্টর ও স্থাপনের আনুষঙ্গিক সামগ্রী",
  "Installation, commissioning and after-sales support scope": "স্থাপন, চালু করার পরীক্ষা ও বিক্রয়োত্তর সহায়তার পরিধি",
  "These values are intentionally not guessed. Confirm them from the exact manufacturer datasheet, supplier listing or final Desh Solar quotation.": "এখানে কোনো তথ্য অনুমান করা হয়নি। প্রস্তুতকারকের নির্দিষ্ট ডেটাশিট, সরবরাহকারীর তালিকা বা দেশ সোলারের চূড়ান্ত কোটেশন থেকে নিশ্চিত করুন।",
  "DECISION SUPPORT": "সিদ্ধান্ত নেওয়ার সহায়তা",
  "Why this product & quick planning.": "পণ্যটি কেন বিবেচনা করবেন এবং দ্রুত পরিকল্পনা।",
  "This uses the same product-selection logic shown in Quick View, so the full Product Details page always contains the complete decision-support information.": "দ্রুত দেখার অংশের মতো একই পণ্য নির্বাচনের নিয়ম এখানে ব্যবহার করা হয়েছে, যাতে বিস্তারিত পৃষ্ঠায় সিদ্ধান্ত নেওয়ার প্রয়োজনীয় তথ্য থাকে।",
  "WHY THIS PRODUCT?": "এই পণ্যটি কেন?",
  "QUICK PLANNING TOOL": "দ্রুত পরিকল্পনার সরঞ্জাম",
  "Review package fit": "প্যাকেজের উপযোগিতা যাচাই করুন",
  "Complete Solar System": "সম্পূর্ণ সোলার সিস্টেম",
  "Complete system / package": "সম্পূর্ণ সিস্টেম / প্যাকেজ",
  "A complete package is a planning path, not a universal fit. Match it to actual connected load, backup hours, phase and site conditions.": "সম্পূর্ণ প্যাকেজ সবার জন্য একরকম উপযুক্ত নয়। সংযুক্ত লোড, ব্যাকআপ সময়, বিদ্যুতের ফেজ ও স্থাপনার পরিস্থিতি অনুযায়ী যাচাই করুন।",
  "A solar pump package is a planning path, not a universal fit. Match it to pump duty, water requirement, solar resource, phase and site conditions.": "সোলার পাম্প প্যাকেজের উপযোগিতা পাম্পের কাজ, পানির প্রয়োজন, সূর্যালোক, ফেজ ও স্থাপনার পরিস্থিতি অনুযায়ী যাচাই করুন।",
  "Review against your actual load profile": "আপনার প্রকৃত বৈদ্যুতিক লোড অনুযায়ী যাচাই করুন",
  "Check connected load, surge, backup hours and PV planning before final package selection.": "প্যাকেজ চূড়ান্ত করার আগে সংযুক্ত লোড, চালুর সময় অতিরিক্ত ক্ষমতা, ব্যাকআপ সময় ও PV পরিকল্পনা যাচাই করুন।",
  "Estimate roof fit": "ছাদের উপযোগিতা হিসাব করুন",
  "Estimate setup fit": "স্থাপনার উপযোগিতা হিসাব করুন",
  "Check load class": "লোডের ক্ষমতা যাচাই করুন",
  "Estimate backup": "ব্যাকআপের হিসাব করুন",
  "Generation": "উৎপাদন",
  "Conversion": "রূপান্তর",
  "Storage": "সংরক্ষণ",
  "Loads": "ব্যবহার",
  "Added to My System": "আমার সিস্টেমে যোগ হয়েছে",
  "Removed from My System": "আমার সিস্টেম থেকে সরানো হয়েছে",
  "Remove from My System −": "আমার সিস্টেম থেকে সরান −",
  "Use in My System +": "আমার সিস্টেমে ব্যবহার করুন +",
  "View My System →": "আমার সিস্টেম দেখুন →",
  "BUILD YOUR SYSTEM": "আপনার সিস্টেম তৈরি করুন",
  "Could not update My System": "আমার সিস্টেম আপডেট করা যায়নি",
  "Please check browser storage and try again.": "ব্রাউজারের স্টোরেজ যাচাই করে আবার চেষ্টা করুন।",
  // DESHSOLAR_PLANNING_BN_V1 — translation-only entries.
  "Portable": "পোর্টেবল",
  "Compact PV": "ছোট আকারের সৌর প্যানেল",
  "Outdoor": "বাইরের ব্যবহার",
  "Available setup area (sq ft)": "স্থাপনের জন্য উপলব্ধ জায়গা (sq ft)",
  "Usable roof area (sq ft)": "ছাদের ব্যবহারযোগ্য জায়গা (sq ft)",
  "Confirm panel wattage before estimating fit": "স্থাপনার হিসাবের আগে প্যানেলের ক্ষমতা নিশ্চিত করুন",
  "Final panel count also depends on real geometry, spacing, orientation and electrical design.": "প্যানেলের মোট সংখ্যা প্রকৃত মাপ, ফাঁক, অবস্থান এবং বৈদ্যুতিক নকশার ওপরও নির্ভর করে।",
  "Confirm rated inverter output": "ইনভার্টারের নির্ধারিত আউটপুট নিশ্চিত করুন",
  "Within a conservative planning range": "সতর্কতামূলক পরিকল্পনার সীমার মধ্যে",
  "Near rated output — review surge": "নির্ধারিত ক্ষমতার কাছাকাছি — চালুর সময় অতিরিক্ত লোড যাচাই করুন",
  "Above rated output — consider larger class": "নির্ধারিত ক্ষমতার বেশি — উচ্চতর ক্ষমতার মডেল বিবেচনা করুন",
  "Estimated running load (W)": "আনুমানিক চলমান লোড (W)",
  "Running-load comparison only. Startup surge, phase, PV input and product limits still require review.": "এটি শুধু চলমান লোডের তুলনা। চালুর সময় অতিরিক্ত লোড, ফেজ, PV ইনপুট ও পণ্যের সীমা আলাদাভাবে যাচাই করতে হবে।",
  "Illustrative backup load (W)": "উদাহরণস্বরূপ ব্যাকআপ লোড (W)",
  "Confirm usable battery energy before estimating runtime": "সম্ভাব্য ব্যাকআপ সময় হিসাবের আগে ব্যাটারির ব্যবহারযোগ্য শক্তি নিশ্চিত করুন",
  "Actual runtime depends on usable energy, load duty cycle, conversion losses and product limits.": "প্রকৃত ব্যাকআপ সময় ব্যবহারযোগ্য শক্তি, লোডের ধরন, রূপান্তরজনিত ক্ষতি ও পণ্যের সীমার ওপর নির্ভর করে।",
  "Uses nominal energy × 85% illustrative factor. Actual runtime depends on load duty cycle and product limits.": "উদাহরণ হিসেবে নামমাত্র শক্তির ৮৫% ব্যবহার করা হয়েছে। প্রকৃত ব্যাকআপ সময় লোডের ধরন ও পণ্যের সীমার ওপর নির্ভর করে।",
  "Product dimensions are not confirmed for this exact listing, so this uses the fallback ~65 sq ft per kWp planning allowance. Final layout requires a site review.": "এই পণ্যের সঠিক মাপ নিশ্চিত নয়। তাই পরিকল্পনার জন্য প্রতি kWp-তে আনুমানিক ৬৫ sq ft ধরা হয়েছে। চূড়ান্ত নকশার আগে সরেজমিন যাচাই প্রয়োজন।",
  "Solar Projects": "সোলার প্রকল্প",
};
const digits = "০১২৩৪৫৬৭৮৯";
function bnNum(text: string) { return text.replace(/\d/g, (n) => digits[Number(n)]); }

/** Presentation-only: original product facts and electrical quantities are not modified. */
export function translatePackageDetail(value: string, locale: "bn" | "en"): string {
  if (locale !== "bn") return value;
  // DESHSOLAR_PHASEC_CENTRAL_I18N_V1: approved shared terms have priority across every technical category.
  const centralized = localizeCatalogUiText(value, locale);
  if (centralized !== value) return centralized;
  if (translations[value]) return translations[value];
  let s = value;
  // Translate only recognized interface phrases; keep exact product model identifiers.
  for (const [english, bangla] of Object.entries(translations)) {
    if (english.length > 14 && s.includes(english)) s = s.replaceAll(english, bangla);
  }
  // Translate quantities and checklist indexes, never arbitrary model/SKU identifiers.
  const unitless = s.replace(/(?:kWh|kWp|kW|Wh|Ah|sq ft|ft|kg|W|V|A|Hz|%)/g, "");
  if (/^[\d\s.,×/()+~–-]+$/.test(unitless)) return bnNum(s);
  // DESHSOLAR_PLANNING_BN_V1: localize calculated descriptions, not the numerical model.
  if (/^~[0-9]+ panels \u2022 ~[0-9.]+ kWp$/.test(s)) {
    return bnNum(s.replace(/panels/g, "টি প্যানেল"));
  }
  if (/^~[0-9.]+ hours illustrative$/.test(s)) {
    return bnNum(s.replace('hours illustrative', "ঘণ্টা (আনুমানিক)"));
  }
  const portable = s.match(/^Uses this product's unfolded face area \(~([0-9.]+) sq ft\) plus a small setup allowance\. Final placement depends on orientation, stand angle and shading\.$/);
  if (portable) return bnNum("এই পণ্যের খোলা অবস্থার পৃষ্ঠতল" + ' (~' + portable[1] + ' sq ft) ' + "এবং সামান্য অতিরিক্ত জায়গা ধরে হিসাব করা হয়েছে। চূড়ান্ত স্থাপন অবস্থান, স্ট্যান্ডের কোণ ও ছায়ার ওপর নির্ভর করবে।");
  const fixed = s.match(/^Uses this product's face area \(~([0-9.]+) sq ft\) plus a ~20% planning allowance for spacing and layout\. Final design still requires roof setbacks, access paths, shading and string checks\.$/);
  if (fixed) return bnNum("পণ্যের পৃষ্ঠতল" + ' (~' + fixed[1] + ' sq ft) ' + "ও জায়গার বিন্যাসের জন্য আনুমানিক ২০% অতিরিক্ত স্থান ধরা হয়েছে। চূড়ান্ত নকশায় ছাদের সীমানা, চলাচলের পথ, ছায়া এবং স্ট্রিং যাচাই প্রয়োজন।");
  return s;
}

export default function PackageDetailText({value}: {value:string}) {
  const { locale } = useLocale();
  return <>{translatePackageDetail(value, locale)}</>;
}
