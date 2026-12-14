/** Phase C shared display-only localization. No catalog, price, or calculation mutation. */
import {localizeCatalogField, catalogDictionary} from "./catalogLocalization";

const EXTRA: Readonly<Record<string,string>> = {
  "PORTABLE POWER TECHNICAL VIEW": "বহনযোগ্য বিদ্যুতের কারিগরি বিবরণ",
  "Output, runtime and charging.": "আউটপুট, ব্যাকআপ সময় ও চার্জিং।",
  "Portable-power products should be matched to the combined wattage of the devices you need to run and the runtime you expect from the stored energy.": "যে যন্ত্রগুলো চালাতে চান সেগুলোর মোট ওয়াট এবং সঞ্চিত শক্তি থেকে প্রত্যাশিত চালনার সময় অনুযায়ী বহনযোগ্য পাওয়ার স্টেশন নির্বাচন করুন।",
  "CATALOGUE RATING": "ক্যাটালগে উল্লেখিত ক্ষমতা",
  "FORMAT": "ধরন",
  "ENERGY VALUE": "শক্তি ধারণক্ষমতা",
  "BEST FOR": "উপযুক্ত ব্যবহার",
  "Portable Power": "বহনযোগ্য পাওয়ার স্টেশন",
  "Confirm usable Wh / kWh": "ব্যবহারযোগ্য Wh / kWh নিশ্চিত করুন",
  "Confirm before portable-power selection": "বহনযোগ্য পাওয়ার স্টেশন নির্বাচনের আগে যাচাই করুন",
  "Usable battery capacity in Wh / kWh": "ব্যাটারির ব্যবহারযোগ্য ধারণক্ষমতা (Wh / kWh)",
  "Continuous AC output and surge capability": "একটানা AC আউটপুট ও তাৎক্ষণিক অতিরিক্ত লোড সামলানোর ক্ষমতা",
  "AC, DC, USB and specialty output ports": "AC, DC, USB এবং অন্যান্য আউটপুট পোর্ট",
  "Solar-input voltage / current and charging limits": "সোলার ইনপুট ভোল্টেজ, কারেন্ট ও চার্জিং সীমা",
  "Recharge time from solar and grid power": "সোলার ও গ্রিড থেকে পুনরায় চার্জ হতে প্রয়োজনীয় সময়",
  "Weight, dimensions and expected runtime for your devices": "ওজন, মাপ এবং আপনার যন্ত্রগুলোর সম্ভাব্য চালনার সময়",
  "Portable power should be compared using both output wattage and stored energy because they answer different questions: what can run, and for how long.": "বহনযোগ্য পাওয়ার স্টেশন তুলনা করার সময় আউটপুট ক্ষমতা ও সঞ্চিত শক্তি দুটোই দেখুন। প্রথমটি জানায় কোন যন্ত্র চলবে, দ্বিতীয়টি জানায় কতক্ষণ চলবে।",
  "This product combines stored energy and usable output in a portable format, so storage and load delivery happen inside one compact product.": "এই বহনযোগ্য পণ্যে শক্তি সংরক্ষণ ও যন্ত্র চালানোর আউটপুট একই ইউনিটে থাকে।",
  "Portable-power selection should be checked against the devices you need to run, their combined wattage and the required runtime.": "যে যন্ত্রগুলো চালাতে চান সেগুলোর মোট ওয়াট এবং প্রয়োজনীয় সময় অনুযায়ী বহনযোগ্য পাওয়ার স্টেশন যাচাই করুন।",
  "Confirm usable capacity, continuous output, surge capability, available ports, charging methods and runtime for your intended devices.": "আপনার যন্ত্রের জন্য ব্যবহারযোগ্য ধারণক্ষমতা, একটানা আউটপুট, সার্জ ক্ষমতা, পোর্ট, চার্জিং পদ্ধতি ও চালনার সময় নিশ্চিত করুন।",
  "Portable Backup": "বহনযোগ্য ব্যাকআপ",
  "Outdoor / Emergency": "বাইরের ব্যবহার / জরুরি পরিস্থিতি",
  "Mobile Power": "চলমান অবস্থায় বিদ্যুৎ",
  "Portable Storage": "বহনযোগ্য শক্তি সংরক্ষণ",
  "Confirm current manufacturer / Desh Solar warranty": "প্রস্তুতকারক / দেশ সোলারের বর্তমান ওয়ারেন্টি নিশ্চিত করুন",
  "Catalogue rating": "ক্যাটালগে উল্লেখিত ক্ষমতা",
  "Catalogue value": "ক্যাটালগে উল্লেখিত তথ্য",
  "Use panel wattage as one part of array design. Roof geometry, string voltage and inverter MPPT limits still determine the final layout.": "প্যানেলের ক্ষমতা সৌর অ্যারের নকশার একটি অংশ। চূড়ান্ত বিন্যাস ছাদের আকৃতি, স্ট্রিং ভোল্টেজ ও ইনভার্টারের MPPT সীমার ওপরও নির্ভর করে।",
  "Use panel wattage as one part of array design; roof geometry, string voltage and inverter MPPT limits still determine the final layout.": "প্যানেলের ক্ষমতা সৌর অ্যারের নকশার একটি অংশ। চূড়ান্ত বিন্যাস ছাদের আকৃতি, স্ট্রিং ভোল্টেজ ও ইনভার্টারের MPPT সীমার ওপরও নির্ভর করে।",
  "Battery selection should start with required backup energy, then confirm voltage, BMS/current limits and inverter compatibility.": "প্রয়োজনীয় ব্যাকআপ শক্তি অনুযায়ী ব্যাটারি নির্বাচন করুন। এরপর ভোল্টেজ, BMS/কারেন্ট সীমা এবং ইনভার্টারের সামঞ্জস্য যাচাই করুন।",
  "Inverter choice should follow the real load profile. Rated output, startup surge, electrical phase, PV input and battery architecture all need to work together.": "প্রকৃত লোডের চাহিদা অনুযায়ী ইনভার্টার বেছে নিন। আউটপুট, শুরুর অতিরিক্ত লোড, ফেজ, PV ইনপুট ও ব্যাটারির সামঞ্জস্য যাচাই করুন।",
  "IPS / UPS selection should follow the real connected load, startup surge, battery voltage, backup-time target and charger capability.": "প্রকৃত সংযুক্ত লোড, শুরুর অতিরিক্ত চাহিদা, ব্যাটারির ভোল্টেজ, ব্যাকআপ সময় ও চার্জারের ক্ষমতা অনুযায়ী IPS / UPS বেছে নিন।",
  "Protection, cable, controller, connector and mounting products must be sized from the electrical and mechanical design; a matching-looking part is not enough.": "সুরক্ষা যন্ত্র, কেবল, কন্ট্রোলার, কানেক্টর ও মাউন্টিং উপকরণ বৈদ্যুতিক ও যান্ত্রিক নকশা অনুযায়ী নির্বাচন করুন। শুধু দেখতে মিলে গেলেই যথেষ্ট নয়।",
  "High-output N-Type panels can reduce module count, but final array design still depends on roof area, string voltage and inverter limits.": "উচ্চ আউটপুটের N-Type প্যানেল প্যানেলের সংখ্যা কমাতে পারে; তবে চূড়ান্ত বিন্যাস ছাদের জায়গা, স্ট্রিং ভোল্টেজ ও ইনভার্টারের সীমার ওপর নির্ভর করে।",
  "PHYSICAL DIMENSIONS": "ভৌত মাত্রা",
  "WEIGHT": "ওজন",
  "WARRANTY REFERENCE": "ওয়ারেন্টির তথ্য",
  "RATED POWER": "নির্ধারিত ক্ষমতা",
  "RATED MODULE OUTPUT": "প্যানেলের নির্ধারিত আউটপুট",
  "INVERTER TECHNICAL VIEW": "ইনভার্টারের কারিগরি বিবরণ",
  "Conversion and compatibility first.": "রূপান্তর ক্ষমতা ও সামঞ্জস্য আগে যাচাই করুন।",
  "Inverter selection depends on much more than rated power. Use the catalogue facts below as the starting point, then verify PV, battery and AC compatibility for the exact model.": "ইনভার্টার নির্বাচন শুধু নির্ধারিত ক্ষমতার ওপর নির্ভর করে না। ক্যাটালগের তথ্য দেখে শুরু করুন, তারপর নির্দিষ্ট মডেলের PV, ব্যাটারি ও AC সামঞ্জস্য নিশ্চিত করুন।",
  "SYSTEM ARCHITECTURE": "সিস্টেমের কাঠামো",
  "AC PHASE": "AC ফেজ",
  "Confirm before inverter selection": "ইনভার্টার নির্বাচনের আগে যাচাই করুন",
  "MPPT count, MPPT voltage range and maximum PV input": "MPPT-এর সংখ্যা, ভোল্টেজ পরিসর এবং সর্বোচ্চ PV ইনপুট",
  "Maximum DC current and recommended solar-array sizing": "সর্বোচ্চ DC কারেন্ট এবং প্রস্তাবিত সৌর অ্যারের ক্ষমতা",
  "AC output phase, voltage and grid requirements": "AC আউটপুট ফেজ, ভোল্টেজ এবং গ্রিডের শর্ত",
  "Battery voltage and BMS communication when applicable": "প্রযোজ্য ক্ষেত্রে ব্যাটারি ভোল্টেজ ও BMS যোগাযোগ",
  "Surge capability, protection functions and IP rating": "সার্জ ক্ষমতা, সুরক্ষা ব্যবস্থা এবং IP রেটিং",
  "Monitoring, communication and installation requirements": "পর্যবেক্ষণ, যোগাযোগ ও স্থাপনার প্রয়োজনীয়তা",
  "BATTERY TECHNICAL VIEW": "ব্যাটারির কারিগরি বিবরণ",
  "Storage capacity and compatibility.": "শক্তি সংরক্ষণক্ষমতা ও সামঞ্জস্য।",
  "Battery suitability depends on voltage, usable energy, BMS communication and current limits. Values shown here come only from the existing catalogue naming and fields.": "ব্যাটারির উপযোগিতা ভোল্টেজ, ব্যবহারযোগ্য শক্তি, BMS যোগাযোগ ও কারেন্ট সীমার ওপর নির্ভর করে। এখানে দেখানো মানগুলো বিদ্যমান ক্যাটালগের তথ্য থেকে নেওয়া।",
  "CATALOGUE CAPACITY": "ক্যাটালগে উল্লেখিত ধারণক্ষমতা",
  "CHEMISTRY": "ব্যাটারির রাসায়নিক ধরন",
  "NOMINAL VOLTAGE": "নামমাত্র ভোল্টেজ",
  "CAPACITY (AH)": "ধারণক্ষমতা (Ah)",
  "ENERGY (KWH)": "শক্তি (kWh)",
  "Only shown when stated in catalogue text": "শুধু ক্যাটালগে উল্লেখ থাকলেই দেখানো হয়েছে",
  "Confirm exact chemistry": "রাসায়নিক ধরন নিশ্চিত করুন",
  "Confirm before battery selection": "ব্যাটারি নির্বাচনের আগে যাচাই করুন",
  "Usable energy and recommended depth of discharge": "ব্যবহারযোগ্য শক্তি এবং প্রস্তাবিত ডিসচার্জের গভীরতা",
  "Continuous and peak charge / discharge current": "একটানা ও সর্বোচ্চ চার্জ / ডিসচার্জ কারেন্ট",
  "BMS type and inverter communication compatibility": "BMS-এর ধরন এবং ইনভার্টারের যোগাযোগ সামঞ্জস্য",
  "Cycle-life conditions and applicable warranty terms": "চার্জ-ডিসচার্জ চক্রের শর্ত এবং প্রযোজ্য ওয়ারেন্টি",
  "Installation orientation, temperature and ventilation limits": "স্থাপনার অবস্থান, তাপমাত্রা ও বায়ু চলাচলের সীমা",
  "Parallel / expansion limits for future storage growth": "ভবিষ্যতে সমান্তরাল সংযোগ ও ক্ষমতা বাড়ানোর সীমা",
  "IPS / UPS TECHNICAL VIEW": "IPS / UPS-এর কারিগরি বিবরণ",
  "Backup architecture and battery compatibility.": "ব্যাকআপ ব্যবস্থার কাঠামো ও ব্যাটারির সামঞ্জস্য।",
  "IPS and UPS products should be selected around load demand, battery-bank voltage, charging behaviour and transfer requirements. Catalogue values are a starting point; confirm the exact model before installation.": "লোডের চাহিদা, ব্যাটারি ব্যাংকের ভোল্টেজ, চার্জিং পদ্ধতি ও বিদ্যুৎ পরিবর্তনের প্রয়োজন বিবেচনা করে IPS / UPS নির্বাচন করুন। স্থাপনার আগে নির্দিষ্ট মডেল নিশ্চিত করুন।",
  "SYSTEM TYPE": "সিস্টেমের ধরন",
  "Confirm before IPS / UPS selection": "IPS / UPS নির্বাচনের আগে যাচাই করুন",
  "Continuous output power and surge capability": "একটানা আউটপুট ক্ষমতা ও সার্জ ক্ষমতা",
  "Input / output voltage and AC phase": "ইনপুট / আউটপুট ভোল্টেজ এবং AC ফেজ",
  "Supported battery-bank voltage and battery chemistry": "সমর্থিত ব্যাটারি ব্যাংকের ভোল্টেজ ও ব্যাটারির রাসায়নিক ধরন",
  "Built-in charger rating and solar-input support where applicable": "বিল্ট-ইন চার্জারের ক্ষমতা এবং প্রযোজ্য ক্ষেত্রে সোলার ইনপুট সুবিধা",
  "Transfer time, waveform and bypass behaviour": "বিদ্যুৎ স্থানান্তরের সময়, ওয়েভফর্ম এবং বাইপাস পদ্ধতি",
  "Protection functions, installation requirements and warranty terms": "সুরক্ষা ব্যবস্থা, স্থাপনার প্রয়োজনীয়তা এবং ওয়ারেন্টির শর্ত",
  "COMPONENT TECHNICAL VIEW": "উপকরণের কারিগরি বিবরণ",
  "Compatibility, rating and installation details.": "সামঞ্জস্য, ক্ষমতা ও স্থাপনার বিবরণ।",
  "Solar components and protection devices must be matched to the electrical and mechanical requirements of the complete system. Confirm the exact model rating before installation.": "সোলার উপকরণ ও সুরক্ষা যন্ত্র সম্পূর্ণ সিস্টেমের বৈদ্যুতিক ও যান্ত্রিক প্রয়োজন অনুযায়ী নির্বাচন করুন। স্থাপনার আগে নির্দিষ্ট মডেলের ক্ষমতা নিশ্চিত করুন।",
  "CATEGORY": "শ্রেণি",
  "Confirm before component installation": "উপকরণ স্থাপনের আগে যাচাই করুন",
  "Exact voltage, current, power or protection rating": "সঠিক ভোল্টেজ, কারেন্ট, ক্ষমতা বা সুরক্ষা রেটিং",
  "Cable size, connector type or terminal requirements where applicable": "প্রযোজ্য ক্ষেত্রে কেবলের মাপ, কানেক্টরের ধরন ও টার্মিনালের চাহিদা",
  "DC / AC suitability and polarity requirements": "DC / AC সামঞ্জস্য ও পোলারিটির শর্ত",
  "Compatibility with the selected inverter, battery and PV array": "নির্বাচিত ইনভার্টার, ব্যাটারি ও PV অ্যারের সামঞ্জস্য",
  "Environmental / IP rating and mounting requirements": "পরিবেশগত / IP রেটিং ও মাউন্টিংয়ের প্রয়োজনীয়তা",
  "Applicable standards, installation instructions and warranty terms": "প্রযোজ্য মানদণ্ড, স্থাপনার নির্দেশনা ও ওয়ারেন্টির শর্ত",
  "COMPLETE SYSTEM TECHNICAL VIEW": "সম্পূর্ণ সিস্টেমের কারিগরি বিবরণ",
  "Treat the package as one engineered system.": "প্যাকেজটিকে একটি সমন্বিত প্রকৌশল ব্যবস্থা হিসেবে বিবেচনা করুন।",
  "A complete solar package should be reviewed as a bill of materials, not as one isolated product. The exact component models and quantities must be confirmed before purchase and installation.": "সম্পূর্ণ সোলার প্যাকেজকে একটি সমন্বিত উপকরণ তালিকা হিসেবে যাচাই করুন। কেনা ও স্থাপনার আগে প্রতিটি যন্ত্রাংশের মডেল ও পরিমাণ নিশ্চিত করতে হবে।",
  "SYSTEM RATING": "সিস্টেমের ক্ষমতা",
  "PACKAGE TYPE": "প্যাকেজের ধরন",
  "PRIMARY APPLICATION": "প্রধান ব্যবহার",
  "ENERGY PATH": "বিদ্যুৎ প্রবাহের ধাপ",
  "PACKAGE BRAND": "প্যাকেজের ব্র্যান্ড",
  "Generation → Conversion → Storage / Loads": "উৎপাদন → রূপান্তর → সংরক্ষণ / ব্যবহার",
  "Confirm the final package bill of materials": "প্যাকেজের চূড়ান্ত উপকরণ তালিকা নিশ্চিত করুন",
  "Solar-panel model, wattage and total panel quantity": "সোলার প্যানেলের মডেল, ক্ষমতা ও মোট সংখ্যা",
  "Inverter model, rating and operating architecture": "ইনভার্টারের মডেল, ক্ষমতা ও কার্যপদ্ধতি",
  "Battery model, voltage, capacity and total storage": "ব্যাটারির মডেল, ভোল্টেজ, ধারণক্ষমতা ও মোট শক্তি সংরক্ষণ",
  "Mounting structure, DC / AC protection and earthing": "মাউন্টিং কাঠামো, DC / AC সুরক্ষা ও আর্থিং",
  "Cable sizes, connectors and installation accessories": "কেবলের মাপ, কানেক্টর ও স্থাপনার আনুষঙ্গিক উপকরণ",
  "Installation, commissioning and after-sales support scope": "স্থাপন, চালু করার পরীক্ষা ও বিক্রয়োত্তর সহায়তার পরিধি",
  "SOLAR PANEL TECHNICAL VIEW": "সোলার প্যানেলের কারিগরি বিবরণ",
  "Generation details that matter.": "সোলার বিদ্যুৎ উৎপাদনের গুরুত্বপূর্ণ বিবরণ।",
  "This view keeps verified catalogue facts separate from the model-specific electrical values that should be confirmed from the final datasheet.": "এই অংশে যাচাইকৃত ক্যাটালগের তথ্য দেখানো হয়েছে; নির্দিষ্ট মডেলের বৈদ্যুতিক মান চূড়ান্ত ডেটাশিট থেকে নিশ্চিত করতে হবে।",
  "Confirm from the exact panel datasheet": "নির্দিষ্ট প্যানেলের ডেটাশিট থেকে নিশ্চিত করুন",
  "PANEL FORMAT": "প্যানেলের ধরন",
  "Fixed PV Module": "স্থায়ী PV মডিউল",
  "Confirm exact model": "নির্দিষ্ট মডেল নিশ্চিত করুন",
  "Solar Conversion": "সৌরবিদ্যুৎ রূপান্তর",
  "System Integration": "সিস্টেমের সমন্বয়",
  "Balance of System": "সিস্টেমের সহায়ক উপকরণ",
  "Portable Power Station": "বহনযোগ্য পাওয়ার স্টেশন",
  "Portable Solar Panel": "বহনযোগ্য সোলার প্যানেল",
  "Generation": "উৎপাদন",
  "Conversion": "রূপান্তর",
  "Storage": "সংরক্ষণ",
  "Loads": "বিদ্যুৎ ব্যবহারকারী যন্ত্র",
  "Long Backup": "দীর্ঘ ব্যাকআপ",
  "Large Backup": "দীর্ঘ ব্যাকআপ",
  "The catalogue positions this product for the use cases above. Match those use cases with your actual project requirement before final selection.": "ক্যাটালগে উল্লেখিত ব্যবহারের সঙ্গে আপনার প্রকল্পের প্রকৃত চাহিদা মিলিয়ে চূড়ান্ত সিদ্ধান্ত নিন।",
  "Solar equipment should be evaluated as part of the whole energy path rather than as an isolated product.": "সোলার উপকরণকে একক পণ্য হিসেবে নয়, পুরো বিদ্যুৎ ব্যবস্থার অংশ হিসেবে বিবেচনা করুন।"
};
const BASE = new Map<string,string>(catalogDictionary().map(([a,b])=>[a.toLocaleLowerCase("en"),b]));
const EXACT = new Map<string,string>(Object.entries(EXTRA).map(([a,b])=>[a.toLocaleLowerCase("en"),b]));
const DIGITS = "০১২৩৪৫৬৭৮৯";
const bdNumber = (value: string) => value.replace(/[0-9]/g, digit => DIGITS[Number(digit)]);
const getExact = (text: string) => EXACT.get(text.trim().toLocaleLowerCase("en")) ?? BASE.get(text.trim().toLocaleLowerCase("en"));
/** Split multi-label facts on separators without modifying original product data. */
export function localizeCatalogUiText(value: string, locale: "en"|"bn"): string {
  if (locale !== "bn" || !value) return value;
  const known = getExact(value);
  if (known !== undefined) return known;
  // Translate multi-tag strings (the content is a list of exact known labels).
  if (/\s[•·]\s/.test(value)) {
    const chunks = value.split(/\s([•·])\s/);
    if (chunks.length >= 3) return chunks.map((part,i)=>i%2?part:(getExact(part)??part)).join(" ").replace(/\s+([•·])\s+/g," $1 ");
  }
  // For technical capacity strings change only the number, never the unit.
  if (/^[0-9\s.,+\-~/×()]+(?:W|Wh|kWh|kW|kWp|Ah|V|VA|sq ft|kg)(?:[0-9\s.,+\-~/×()A-Za-z]*)?$/.test(value) && !/[A-Za-z]{4,}/.test(value)) return bdNumber(value);
  return value;
}

const TITLE_PHRASES: ReadonlyArray<readonly [RegExp,string]> = [
  [/\bPortable\s+Power\s+Station\b/gi, "বহনযোগ্য পাওয়ার স্টেশন"],
  [/\bPortable\s+Solar\s+Panel\b/gi, "পোর্টেবল সোলার প্যানেল"],
  [/\bFoldable\s+Solar\s+Panel\b/gi, "ভাঁজযোগ্য সোলার প্যানেল"],
  [/\bSolar\s+Power\s+Station\b/gi, "সোলার পাওয়ার স্টেশন"],
  [/\bSolar\s+Panel\b/gi, "সোলার প্যানেল"],
  [/\bSolar\s+Power\s+System\b/gi, "সোলার পাওয়ার সিস্টেম"],
  [/\bHybrid\s+Solar\s+Inverter\b/gi, "হাইব্রিড সোলার ইনভার্টার"],
  [/\bSolar\s+Inverter\b/gi, "সোলার ইনভার্টার"],
  [/\bLithium\s+Battery\b/gi, "লিথিয়াম ব্যাটারি"],
  [/\bCharge\s+Controller\b/gi, "চার্জ কন্ট্রোলার"],
  [/\bOff-Grid\b/gi, "অফ-গ্রিড"],
  [/\bOn-Grid\b/gi, "অন-গ্রিড"],
  [/\bHybrid\b/gi, "হাইব্রিড"],
  [/\bComplete\s+Solar\s+System\b/gi, "সম্পূর্ণ সোলার সিস্টেম"],
  [/\bCombo\s+Package\b/gi, "কম্বো প্যাকেজ"],
];
/** Conservative title transforms. Brand/model tokens are never rewritten. */
export function localizeCatalogUiTitle(title: string, locale:"en"|"bn"):string {
  if(locale!=="bn")return title;
  let result=title;
  for(const [rule,bn] of TITLE_PHRASES) result=result.replace(rule,bn);
  // Only ratings delimited by spaces or punctuation; model identifiers like LVTS-64314 remain ASCII.
  result=result.replace(/(^|[^A-Za-z0-9])([0-9]+(?:\.[0-9]+)?)(?=\s*(?:kWh|Wh|kW|W|Ah|V|VA|HP)\b)/gi, (_all,prefix,quantity)=>prefix+bdNumber(quantity));
  return result;
}
export function localizeCatalogUiField(value:string,field:"role"|"bestFor"|"categoryLabel"|"subcategory"|"warranty",locale:"en"|"bn"):string {
  if(locale!=="bn")return value;
  return getExact(value) ?? localizeCatalogField(value,field,locale).text;
}
