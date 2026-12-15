"use client";

import { useEffect, type RefObject } from "react";

/** Presentation-only translations; canonical business values remain English. */
const bengali: Record<string, string> = {
  // DESHSOLAR_BYS_V2_PHASE12
  "Viable Solar Space": "সৌরবিদ্যুৎ স্থাপনের উপযোগী স্থান",
  "Roof-Top or Government-approved non-agricultural Land": "ছাদ অথবা সরকার অনুমোদিত অকৃষি জমি",
  "Step 05 • Viable Solar Space": "ধাপ ০৫ • সৌরবিদ্যুৎ স্থাপনের উপযোগী স্থান",
  "Government-approved non-agricultural land": "সরকার অনুমোদিত অকৃষি জমি",
  "Cold Storage": "হিমাগার",
  "EV Charging Station": "ইভি চার্জিং স্টেশন",
  "Solar Energy Plant": "সৌরবিদ্যুৎ উৎপাদন কেন্দ্র",
  "Solar Energy Export + Backup": "সৌরবিদ্যুৎ রপ্তানি + ব্যাকআপ",
  "100% Solar System Dependency": "১০০% সৌরবিদ্যুৎ নির্ভরতা",
  "ESS Energy Storage System": "ESS শক্তি সংরক্ষণ ব্যবস্থা",
  "ESS + Energy Export": "ESS + বিদ্যুৎ রপ্তানি",
  "Swapping Station": "ব্যাটারি বদল স্টেশন",
  "DC to DC Charging": "DC থেকে DC চার্জিং",
  "Refrigeration, compressors and backup continuity.": "শীতলীকরণ, কম্প্রেসর ও নিরবচ্ছিন্ন ব্যাকআপ।",
  "Charging demand, storage and charging infrastructure.": "চার্জিং চাহিদা, শক্তি সংরক্ষণ ও চার্জিং অবকাঠামো।",
  "Generation projects, viable land and grid connection.": "বিদ্যুৎ উৎপাদন প্রকল্প, উপযোগী জমি ও গ্রিড সংযোগ।",
  "Plan energy export and outage backup; export eligibility requires review.": "বিদ্যুৎ রপ্তানি ও বিভ্রাটকালীন ব্যাকআপ পরিকল্পনা করুন; রপ্তানির যোগ্যতা যাচাই প্রয়োজন।",
  "Target solar independence; year-round supply requires engineering review.": "সৌরবিদ্যুৎ নির্ভরতার লক্ষ্য নির্ধারণ করুন; সারা বছরের সরবরাহের জন্য প্রকৌশল যাচাই প্রয়োজন।",
  "Collect site and grid connection information for a generation project.": "উৎপাদন প্রকল্পের স্থান ও গ্রিড সংযোগের তথ্য সংগ্রহ করুন।",
  "Plan energy storage for charging demand.": "চার্জিং চাহিদার জন্য শক্তি সংরক্ষণের পরিকল্পনা করুন।",
  "Plan storage and energy export together.": "শক্তি সংরক্ষণ ও বিদ্যুৎ রপ্তানির সমন্বিত পরিকল্পনা করুন।",
  "Plan battery swapping infrastructure.": "ব্যাটারি বদলের অবকাঠামো পরিকল্পনা করুন।",
  "Plan a dedicated DC charging architecture.": "স্বতন্ত্র DC চার্জিং ব্যবস্থার পরিকল্পনা করুন।",
  "Cold storage preliminary load profile": "হিমাগারের প্রাথমিক লোড প্রোফাইল",
  "Record auxiliary and refrigeration loads. Actual compressor ratings and duty cycles require engineering review.": "সহায়ক ও শীতলীকরণ লোডের তথ্য দিন। কম্প্রেসরের প্রকৃত ক্ষমতা ও চলার সময় যাচাই প্রয়োজন।",
  "Refrigeration & auxiliaries": "শীতলীকরণ ও সহায়ক যন্ত্র",
  "Example load blocks only; verify nameplate ratings.": "শুধু উদাহরণ লোড; নেমপ্লেটের প্রকৃত ক্ষমতা যাচাই করুন।",
  "EV charging project information": "ইভি চার্জিং প্রকল্পের তথ্য",
  "Record site auxiliary loads only. Charger demand, ESS and DC architecture require a separate design.": "শুধু স্থাপনার সহায়ক লোড দিন। চার্জার চাহিদা, ESS ও DC ব্যবস্থার জন্য পৃথক নকশা প্রয়োজন।",
  "Site auxiliary loads": "স্থাপনার সহায়ক লোড",
  "Solar plant project information": "সৌরবিদ্যুৎ উৎপাদন কেন্দ্রের তথ্য",
  "Record site auxiliary loads only. Plant capacity and grid export require a dedicated engineering study.": "শুধু স্থাপনার সহায়ক লোড দিন। কেন্দ্রের ক্ষমতা ও গ্রিডে রপ্তানির জন্য পৃথক প্রকৌশল সমীক্ষা প্রয়োজন।",
  "Land eligibility and government approval must be verified separately.": "জমির যোগ্যতা ও সরকারি অনুমোদন আলাদাভাবে যাচাই করতে হবে।",
  "Skipped — not required": "বাদ — প্রয়োজন নেই",
  "Not requested": "চাওয়া হয়নি",
  "Technical review required": "প্রযুক্তিগত যাচাই প্রয়োজন",
  "Equipment sizing": "যন্ত্রপাতির ক্ষমতা নির্ধারণ",
  "Solar bill-reduction profile": "বিদ্যুৎ বিল কমানোর সৌর পরিকল্পনা",
  "Specialized project consultation": "বিশেষায়িত প্রকল্পের পরামর্শ",
  "Viable solar space → electricity context → preliminary PV estimate → technical review.": "উপযোগী সৌর স্থান → বিদ্যুতের তথ্য → প্রাথমিক সৌর হিসাব → প্রযুক্তিগত যাচাই।",
  "Collect project inputs → technical consultation → dedicated system design.": "প্রকল্পের তথ্য সংগ্রহ → প্রযুক্তিগত পরামর্শ → স্বতন্ত্র সিস্টেম নকশা।",
  "Dedicated project design required": "স্বতন্ত্র প্রকল্প নকশা প্রয়োজন",
  "These inputs are for consultation only. Specialized sizing and product recommendations are not available yet.": "এই তথ্য শুধু পরামর্শের জন্য। বিশেষায়িত ক্ষমতা নির্ধারণ ও পণ্য সুপারিশ এখনও উপলব্ধ নয়।",
  "Appliance and backup sizing are not requested. PV generation is a preliminary estimate; actual savings and inverter selection depend on daytime use, grid connection and engineering review.": "যন্ত্রপাতি ও ব্যাকআপের হিসাব চাওয়া হয়নি। সৌর উৎপাদন প্রাথমিক অনুমান; প্রকৃত সাশ্রয় ও ইনভার্টার নির্বাচন দিনের ব্যবহার, গ্রিড সংযোগ ও প্রকৌশল যাচাইয়ের ওপর নির্ভর করে।",
  "Energy export and full solar independence are planning objectives, not verified outcomes.": "বিদ্যুৎ রপ্তানি ও সম্পূর্ণ সৌর নির্ভরতা পরিকল্পনার লক্ষ্য, যাচাইকৃত ফল নয়।",
  "Automatic equipment selection is not available for this planning route.": "এই পরিকল্পনায় স্বয়ংক্রিয় যন্ত্রপাতি নির্বাচন উপলব্ধ নয়।",
  "COLD STORAGE LOAD PROFILE": "হিমাগারের লোড প্রোফাইল",
  "EV CHARGING STATION LOAD PROFILE": "ইভি চার্জিং স্টেশনের লোড প্রোফাইল",
  "SOLAR ENERGY PLANT LOAD PROFILE": "সৌরবিদ্যুৎ উৎপাদন কেন্দ্রের লোড প্রোফাইল",
  "Desh Solar Smart System Builder": "দেশ সোলার স্মার্ট সিস্টেম বিল্ডার",
  "Design around your": "আপনার চাহিদা অনুযায়ী পরিকল্পনা করুন",
  "real energy life.": "বাস্তব বিদ্যুৎ ব্যবহার।",
  "Tell us what you power, how long you need backup and how much roof you have. The builder turns that into a clear preliminary solar profile and matching Desh Solar product paths.": "আপনার যন্ত্রপাতি, ব্যাকআপের সময় ও ছাদের আয়তন জানান। সিস্টেম বিল্ডার একটি প্রাথমিক সৌরবিদ্যুৎ পরিকল্পনা ও উপযুক্ত পণ্য দেখাবে।",
  "Start My Solar Design →": "আমার সোলার পরিকল্পনা শুরু করুন →",
  "Explore Products": "পণ্য দেখুন",
  "Planning estimates only. Final sizing, protection, phase, surge, compatibility and installation must be verified by Desh Solar technical personnel.": "এগুলো প্রাথমিক হিসাবমাত্র। চূড়ান্ত আকার, সুরক্ষা, ফেজ, স্টার্টআপ লোড, সামঞ্জস্য এবং স্থাপন দেশ সোলারের কারিগরি দলকে যাচাই করতে হবে।",
  "Sun": "সূর্য",
  "Energy": "শক্তি",
  "Panels": "প্যানেল",
  "Inverter": "ইনভার্টার",
  "Battery": "ব্যাটারি",
  "Loads": "লোড",
  "Planning PV": "পরিকল্পিত সৌর ক্ষমতা",
  "Waiting for inputs": "তথ্যের অপেক্ষায়",
  "Backup target": "ব্যাকআপের লক্ষ্য",
  "Current step": "বর্তমান ধাপ",
  "Build Your System": "আপনার সিস্টেম তৈরি করুন",
  "Selected from Products": "পণ্য তালিকা থেকে নির্বাচিত",
  "Guided solar design": "ধাপে ধাপে সোলার পরিকল্পনা",
  "7-step planning flow": "৭ ধাপের পরিকল্পনা",
  "Property": "স্থাপনা",
  "Goal": "লক্ষ্য",
  "Appliances": "যন্ত্রপাতি",
  "Backup": "ব্যাকআপ",
  "Roof": "ছাদ",
  "Electricity": "বিদ্যুৎ",
  "Your System": "আপনার সিস্টেম",
  "What are we powering?": "কোন স্থাপনার জন্য বিদ্যুৎ?",
  "What matters most?": "সবচেয়ে গুরুত্বপূর্ণ কী?",
  "Property-based load profile": "স্থাপনাভিত্তিক লোড প্রোফাইল",
  "How many hours?": "কত ঘণ্টা?",
  "PV installation potential": "সোলার স্থাপনের সম্ভাবনা",
  "Bill, units & phase": "বিল, ইউনিট ও ফেজ",
  "Profile & product paths": "পরিকল্পনা ও পণ্য",
  "Step 01 • Property": "ধাপ ০১ • স্থাপনা",
  "What are you powering?": "কোন স্থাপনার জন্য বিদ্যুৎ চান?",
  "Choose the environment first. The same solar hardware behaves very differently in a home, business, factory or irrigation project.": "প্রথমে স্থাপনার ধরন বেছে নিন। একই সোলার সরঞ্জাম বাসা, ব্যবসা, কারখানা ও সেচ প্রকল্পে ভিন্নভাবে কাজ করে।",
  "Home": "বাসা",
  "Business": "ব্যবসা",
  "Factory": "কারখানা",
  "Agriculture": "কৃষি",
  "Filling Station": "ফিলিং স্টেশন",
  "Other": "অন্যান্য",
  "Residential rooftop, family loads, backup and hybrid solar.": "বাড়ির ছাদ, পারিবারিক বিদ্যুৎ চাহিদা, ব্যাকআপ ও হাইব্রিড সোলার।",
  "Office / Business": "অফিস / ব্যবসা",
  "Commercial daytime use, backup continuity and electricity-cost reduction.": "দিনের বিদ্যুৎ ব্যবহার, নিরবচ্ছিন্ন ব্যাকআপ ও বিদ্যুৎ খরচ কমানো।",
  "Factory / Industry": "কারখানা / শিল্প",
  "Large three-phase loads, motors, machinery and project engineering.": "বড় থ্রি-ফেজ লোড, মোটর, যন্ত্রপাতি ও প্রকল্প প্রকৌশল।",
  "Agriculture / Irrigation": "কৃষি / সেচ",
  "Pumps, daytime operation, rural sites and agricultural energy use.": "পাম্প, দিনের কাজ, গ্রামীণ স্থাপনা ও কৃষি বিদ্যুৎ ব্যবহার।",
  "Commercial facility backup, lighting, pumps and integrated solar power.": "বাণিজ্যিক স্থাপনার ব্যাকআপ, আলো, পাম্প ও সমন্বিত সোলার বিদ্যুৎ।",
  "Other Project": "অন্যান্য প্রকল্প",
  "Start with a general profile and move into technical consultation.": "সাধারণ তথ্য দিয়ে শুরু করে কারিগরি পরামর্শ নিন।",
  "Step 02 • Goal": "ধাপ ০২ • লক্ষ্য",
  "What do you want solar to do?": "সোলার থেকে কী সুবিধা চান?",
  "The builder changes its planning emphasis depending on whether your main priority is savings, backup or maximum continuity.": "আপনার লক্ষ্য সাশ্রয়, ব্যাকআপ বা নিরবচ্ছিন্ন বিদ্যুৎ—যেটি হবে, পরিকল্পনার গুরুত্বও সে অনুযায়ী বদলাবে।",
  "Reduce Electricity Bill": "বিদ্যুৎ বিল কমান",
  "Prioritize solar generation and daytime grid offset.": "সোলার উৎপাদন বাড়িয়ে দিনের গ্রিড বিদ্যুৎ ব্যবহার কমান।",
  "Backup During Outages": "বিদ্যুৎ বিভ্রাটে ব্যাকআপ",
  "Prioritize inverter headroom, essential loads and storage.": "ইনভার্টারের অতিরিক্ত ক্ষমতা, জরুরি লোড ও ব্যাটারি সংরক্ষণকে গুরুত্ব দিন।",
  "Solar + Backup": "সোলার + ব্যাকআপ",
  "Balance generation, battery storage and outage continuity.": "বিদ্যুৎ উৎপাদন, ব্যাটারি ও বিভ্রাটকালীন সরবরাহের ভারসাম্য রাখুন।",
  "Maximum Energy Independence": "সর্বোচ্চ বিদ্যুৎ স্বনির্ভরতা",
  "Plan for higher solar contribution and stronger storage coverage.": "বেশি সোলার উৎপাদন ও উন্নত ব্যাটারি সংরক্ষণের পরিকল্পনা করুন।",
  "I Need Expert Advice": "বিশেষজ্ঞের পরামর্শ চাই",
  "Collect the basics and let Desh Solar engineers determine the right architecture.": "প্রাথমিক তথ্য দিন; দেশ সোলারের প্রকৌশলীরা উপযুক্ত সিস্টেম নির্ধারণ করবেন।",
  "Step 03 • Appliances": "ধাপ ০৩ • যন্ত্রপাতি",
  "What needs to stay powered?": "কোন যন্ত্রগুলো চালু রাখতে চান?",
  "Your appliance list now adapts to the property selected in Step 1. Add only the loads that matter; motors and compressors include higher startup multipliers.": "প্রথম ধাপে নির্বাচিত স্থাপনা অনুযায়ী যন্ত্রের তালিকা দেখানো হচ্ছে। প্রয়োজনীয় লোড বেছে নিন; মোটর ও কম্প্রেসরের অতিরিক্ত স্টার্টআপ লোড হিসাব করা হয়।",
  "LOAD PROFILE": "লোড প্রোফাইল",
  "Quick presets": "প্রস্তুত লোড সেট",
  "Clear all": "সব মুছুন",
  "Quantity": "পরিমাণ",
  "Current planning connected load": "বর্তমান পরিকল্পিত সংযুক্ত লোড",
  "Step 04 • Backup": "ধাপ ০৪ • ব্যাকআপ",
  "How long should the selected loads run?": "নির্বাচিত যন্ত্রগুলো কতক্ষণ চলবে?",
  "Battery capacity is estimated from the selected load, backup duration and simplified efficiency/reserve assumptions.": "লোড, ব্যাকআপের সময়, দক্ষতা ও সংরক্ষিত ক্ষমতার ভিত্তিতে ব্যাটারির প্রাথমিক হিসাব করা হয়।",
  "Short backup": "স্বল্প ব্যাকআপ",
  "Balanced": "ভারসাম্যপূর্ণ",
  "Extended": "বর্ধিত",
  "Long backup": "দীর্ঘ ব্যাকআপ",
  "Maximum demo": "সর্বোচ্চ প্রদর্শনী",
  "Custom backup duration (hours)": "নিজের ব্যাকআপ সময় (ঘণ্টা)",
  "Optional custom value": "ইচ্ছেমতো সময় লিখুন",
  "Planning storage requirement": "পরিকল্পিত সংরক্ষণক্ষমতা",
  "Add appliances to calculate battery capacity.": "ব্যাটারির ক্ষমতা জানতে যন্ত্রপাতি যোগ করুন।",
  "Step 05 • Roof": "ধাপ ০৫ • ছাদ",
  "How much usable installation area is available?": "স্থাপনের জন্য কতটুকু জায়গা আছে?",
  "Enter total installation area or roof dimensions. Desh Solar first estimates usable space, then calculates a conservative planning capacity. Final placement needs a site survey.": "ছাদের মোট আয়তন বা দৈর্ঘ্য-প্রস্থ দিন। ব্যবহারযোগ্য জায়গা নির্ধারণ করে প্রাথমিক সোলার ক্ষমতা হিসাব করা হবে। চূড়ান্ত স্থাপনের জন্য সরেজমিন জরিপ দরকার।",
  "Roof / installation type": "ছাদ / স্থাপনার ধরন",
  "Flat concrete roof": "সমতল কংক্রিট ছাদ",
  "Metal / industrial roof": "টিন / শিল্পকারখানার ছাদ",
  "Ground mount": "মাটিতে স্থাপন",
  "Other / not sure": "অন্যান্য / নিশ্চিত নই",
  "Area input method": "আয়তন দেওয়ার পদ্ধতি",
  "Total area in square feet": "মোট আয়তন (বর্গফুট)",
  "Length × width (feet)": "দৈর্ঘ্য × প্রস্থ (ফুট)",
  "Total roof / installation area (sq ft)": "ছাদ / স্থাপনার মোট আয়তন (বর্গফুট)",
  "Length (ft)": "দৈর্ঘ্য (ফুট)",
  "Width (ft)": "প্রস্থ (ফুট)",
  "Total footprint:": "মোট আয়তন:",
  "Estimated usable area (%)": "আনুমানিক ব্যবহারযোগ্য জায়গা (%)",
  "Initial assumption: 70% concrete, 80% tin/metal; adjust if needed. Final site measurement required.": "প্রাথমিকভাবে কংক্রিটে ৭০% ও টিনে ৮০% ধরা হয়েছে। প্রয়োজনে বদলান; চূড়ান্ত পরিমাপ আবশ্যক।",
  "Approximate shading condition": "আনুমানিক ছায়ার অবস্থা",
  "Low shading": "অল্প ছায়া",
  "Some shading / obstruction": "কিছু ছায়া / বাধা",
  "Significant shading": "বেশি ছায়া",
  "Not sure": "নিশ্চিত নই",
  "Shading reduces estimated generation, not physical roof area.": "ছায়া বিদ্যুৎ উৎপাদন কমায়, ছাদের প্রকৃত আয়তন নয়।",
  "Target solar offset": "সোলার দিয়ে বিদ্যুৎ চাহিদা পূরণের লক্ষ্য",
  "YOUR ROOF CAN FIT": "আপনার ছাদে স্থাপন সম্ভব",
  "Estimated usable area": "আনুমানিক ব্যবহারযোগ্য আয়তন",
  "Roof capacity limit": "ছাদের ক্ষমতার সীমা",
  "Energy-sized array": "চাহিদা অনুযায়ী প্যানেল",
  "No panels fit / needed": "প্যানেল বসানো সম্ভব নয় / প্রয়োজন নেই",
  "The roof estimate is smaller than the energy target. The PV recommendation has been capped at the available area; alternatives require technical review.": "ছাদের ধারণক্ষমতা বিদ্যুতের লক্ষ্যের চেয়ে কম। প্রস্তাবিত প্যানেল সংখ্যা জায়গার ভিত্তিতে সীমিত করা হয়েছে; বিকল্পের জন্য কারিগরি পর্যালোচনা প্রয়োজন।",
  "Step 06 • Electricity": "ধাপ ০৬ • বিদ্যুৎ",
  "Give the system some energy context.": "আপনার বিদ্যুৎ ব্যবহারের তথ্য দিন।",
  "Monthly units are more useful than a bill, but either one can provide a rough starting scale. The tariff here is only an illustrative planning input.": "মাসিক ইউনিট বিলের তুলনায় বেশি সহায়ক, তবে যেকোনোটি দিয়ে প্রাথমিক হিসাব শুরু করা যায়। এখানে ব্যবহৃত ট্যারিফ কেবল উদাহরণ।",
  "Monthly electricity bill (৳)": "মাসিক বিদ্যুৎ বিল (৳)",
  "Example: 6000": "উদাহরণ: ৬০০০",
  "Used only for an illustrative bill-offset view.": "শুধু আনুমানিক বিল সাশ্রয়ের হিসাবের জন্য ব্যবহৃত।",
  "Monthly electricity use / units (kWh)": "মাসিক বিদ্যুৎ ব্যবহার (kWh)",
  "Example: 500": "উদাহরণ: ৫০০",
  "If known, this becomes the main energy-sizing input.": "এই তথ্য থাকলে সেটিই সিস্টেমের আকার নির্ধারণে প্রধান ভিত্তি হবে।",
  "Electrical phase": "বিদ্যুতের ফেজ",
  "Single phase": "সিঙ্গেল ফেজ",
  "Three phase": "থ্রি ফেজ",
  "Illustrative tariff (৳ / unit)": "আনুমানিক ট্যারিফ (৳ / ইউনিট)",
  "Not a utility tariff quote. Change it if you want to test a different assumption.": "এটি বিদ্যুৎ সরবরাহকারীর প্রকৃত ট্যারিফ নয়। প্রয়োজনে পরিবর্তন করুন।",
  "How much of your electricity is typically used during daylight?": "আপনার কত শতাংশ বিদ্যুৎ দিনে ব্যবহৃত হয়?",
  "Mostly night": "বেশিরভাগ রাতে",
  "Mostly day": "বেশিরভাগ দিনে",
  "Step 07 • Your Solar System": "ধাপ ০৭ • আপনার সোলার সিস্টেম",
  "Your preliminary solar profile.": "আপনার প্রাথমিক সোলার পরিকল্পনা।",
  "This is a planning recommendation, not a final engineering design. Use it to understand system scale and start a more informed Desh Solar consultation.": "এটি পরিকল্পনার পরামর্শ, চূড়ান্ত প্রকৌশল নকশা নয়। সিস্টেমের আনুমানিক ক্ষমতা বুঝে দেশ সোলারের সঙ্গে বিস্তারিত আলোচনা করুন।",
  "Planning recommendation": "পরিকল্পনার সুপারিশ",
  "Connected Load": "সংযুক্ত লোড",
  "Planning Surge": "স্টার্টআপ লোডের হিসাব",
  "Inverter Class": "ইনভার্টারের ক্ষমতা",
  "Battery Planning": "ব্যাটারির পরিকল্পনা",
  "PV Planning (energy-sized)": "চাহিদাভিত্তিক সোলার পরিকল্পনা",
  "Roof Can Fit (maximum)": "ছাদে সর্বোচ্চ স্থাপন সম্ভব",
  "590W Panel Count": "৫৯০W প্যানেলের সংখ্যা",
  "Estimated energy & bill view": "আনুমানিক বিদ্যুৎ ও বিল",
  "Illustrative planning only": "শুধু প্রাথমিক পরিকল্পনার জন্য",
  "Estimated daily solar generation": "দৈনিক আনুমানিক সোলার উৎপাদন",
  "Estimated monthly generation": "মাসিক আনুমানিক উৎপাদন",
  "Estimated annual generation": "বার্ষিক আনুমানিক উৎপাদন",
  "Illustrative bill before solar": "সোলারের আগে আনুমানিক বিল",
  "Illustrative grid cost after solar": "সোলারের পরে আনুমানিক গ্রিড খরচ",
  "Matching Desh Solar product paths": "দেশ সোলারের উপযুক্ত পণ্য",
  "Compatibility must be technically confirmed": "কারিগরিভাবে সামঞ্জস্য নিশ্চিত করতে হবে",
  "Solar Panel": "সোলার প্যানেল",
  "View Product Details →": "পণ্যের বিস্তারিত দেখুন →",
  "Hybrid Inverter": "হাইব্রিড ইনভার্টার",
  "Storage": "বিদ্যুৎ সংরক্ষণ",
  "Browse batteries →": "ব্যাটারি দেখুন →",
  "Three planning directions": "পরিকল্পনার তিনটি বিকল্প",
  "Understand the trade-off instead of seeing one answer": "একটি বিকল্পের বদলে তিনটির সুবিধা-অসুবিধা তুলনা করুন",
  "Best Value": "সাশ্রয়ী বিকল্প",
  "Lean planning": "মিতব্যয়ী পরিকল্পনা",
  "Recommended": "প্রস্তাবিত",
  "Balanced planning": "ভারসাম্যপূর্ণ পরিকল্পনা",
  "Maximum Backup": "সর্বোচ্চ ব্যাকআপ",
  "More storage headroom": "বেশি ব্যাটারি সংরক্ষণ",
  "Why this system?": "কেন এই সিস্টেম?",
  "Plain-language engineering logic": "সহজ ভাষায় প্রকৌশল ব্যাখ্যা",
  "Why this inverter class?": "ইনভার্টারের এই ক্ষমতা কেন?",
  "Why this battery capacity?": "ব্যাটারির এই ক্ষমতা কেন?",
  "Why this PV size?": "প্যানেলের এই ক্ষমতা কেন?",
  "Closest listed Desh Solar system path": "দেশ সোলারের নিকটতম সিস্টেম বিকল্প",
  "Not a compatibility guarantee": "সামঞ্জস্যের নিশ্চয়তা নয়",
  "Build This System →": "এই সিস্টেম তৈরি করুন →",
  "Save / Print PDF": "পিডিএফ সংরক্ষণ / প্রিন্ট",
  "Download Profile": "প্রোফাইল ডাউনলোড",
  "Request Engineering Review →": "প্রকৌশল পর্যালোচনা চাই →",
  "Start Again": "আবার শুরু করুন",
  "← Back": "← ফিরে যান",
  "Continue →": "এগিয়ে যান →",
  "Live system preview": "সিস্টেমের লাইভ প্রিভিউ",
  "Connected load": "সংযুক্ত লোড",
  "Planning surge": "স্টার্টআপ লোডের হিসাব",
  "Inverter class": "ইনভার্টারের ক্ষমতা",
  "Recommended PV": "প্রস্তাবিত সোলার ক্ষমতা",
  "Roof Can Fit": "ছাদে স্থাপন সম্ভব",
  "Panel count": "প্যানেলের সংখ্যা",
  "Current planning path": "বর্তমান পরিকল্পনার পথ",
  "Part 02 • Interactive System Builder": "অংশ ০২ • ইন্টারঅ্যাকটিভ সিস্টেম বিল্ডার",
  "Turn the planning result into an actual product system.": "পরিকল্পনা থেকে বাস্তব পণ্যভিত্তিক সিস্টেম তৈরি করুন।",
  "The 7-step planner established the target scale. Now choose real Desh Solar catalogue products, adjust quantities and review the compatibility signals before final engineering approval.": "৭ ধাপে সিস্টেমের প্রাথমিক ক্ষমতা নির্ধারিত হয়েছে। এবার ক্যাটালগ থেকে পণ্য বেছে নিয়ে পরিমাণ ও সামঞ্জস্য যাচাই করুন। চূড়ান্ত প্রকৌশল অনুমোদন প্রয়োজন।",
  "Compatibility snapshot": "সামঞ্জস্যের সারসংক্ষেপ",
  "No automatic warnings": "স্বয়ংক্রিয় কোনো সতর্কতা নেই",
  "Storage Target": "ব্যাটারির লক্ষ্য",
  "Electrical Phase": "বিদ্যুতের ফেজ",
  "Backup Target": "ব্যাকআপের লক্ষ্য",
  "01 • PV ARRAY": "০১ • সোলার প্যানেল অ্যারে",
  "Solar Panels": "সোলার প্যানেল",
  "No panel selected.": "কোনো প্যানেল নির্বাচন করা হয়নি।",
  "Panel quantity": "প্যানেলের সংখ্যা",
  "Change Solar Panel →": "সোলার প্যানেল বদলান →",
  "02 • CONTROL + CONVERSION": "০২ • নিয়ন্ত্রণ ও রূপান্তর",
  "No inverter selected.": "কোনো ইনভার্টার নির্বাচন করা হয়নি।",
  "System quantity": "সিস্টেমের সংখ্যা",
  "1 inverter": "১টি ইনভার্টার",
  "Change Inverter →": "ইনভার্টার বদলান →",
  "03 • STORAGE": "০৩ • ব্যাটারি সংরক্ষণ",
  "No battery selected.": "কোনো ব্যাটারি নির্বাচন করা হয়নি।",
  "Battery quantity": "ব্যাটারির সংখ্যা",
  "Change Battery →": "ব্যাটারি বদলান →",
  "Selected System": "নির্বাচিত সিস্টেম",
  "Priced equipment subtotal": "মূল্যযুক্ত যন্ত্রপাতির মোট দাম",
  "Equipment subtotal": "যন্ত্রপাতির মোট দাম",
  "Based only on the selected catalogue products above.": "শুধু উপরে নির্বাচিত ক্যাটালগ পণ্যের ভিত্তিতে।",
  "Add Selected Products to Cart →": "নির্বাচিত পণ্য কার্টে যোগ করুন →",
  "Send System to WhatsApp": "সিস্টেমের তথ্য WhatsApp-এ পাঠান",
  "Download System Design": "সিস্টেম নকশা ডাউনলোড করুন",
  "Print System Design": "সিস্টেম নকশা প্রিন্ট করুন",
  "Desh Solar • System Design": "দেশ সোলার • সিস্টেম নকশা",
  "How to contact you": "আপনার সঙ্গে যোগাযোগের তথ্য",
  "Add your contact details before continuing to WhatsApp with the selected system design.": "নির্বাচিত সিস্টেম WhatsApp-এ পাঠানোর আগে যোগাযোগের তথ্য দিন।",
  "Close contact form": "যোগাযোগ ফর্ম বন্ধ করুন",
  "Full Name *": "পূর্ণ নাম *",
  "Your full name": "আপনার পূর্ণ নাম",
  "Phone *": "ফোন *",
  "Email": "ইমেইল",
  "Optional": "ঐচ্ছিক",
  "District / City": "জেলা / শহর",
  "Dhaka, Chattogram...": "ঢাকা, চট্টগ্রাম...",
  "Cancel": "বাতিল করুন",
  "Saving customer details…": "গ্রাহকের তথ্য সংরক্ষণ হচ্ছে…",
  "Continue to WhatsApp →": "WhatsApp-এ এগিয়ে যান →",
  "Your details are saved to the Desh Solar customer table and added to the WhatsApp message for this system design.": "আপনার তথ্য দেশ সোলারের গ্রাহক তালিকায় সংরক্ষিত হয় এবং এই সিস্টেমের WhatsApp বার্তায় যুক্ত হয়।",
  "Desh Solar Catalogue": "দেশ সোলারের পণ্য তালিকা",
  "Choose": "বেছে নিন",
  "Recommended and compatible-looking options are shown first. Final technical compatibility still requires engineering review.": "প্রস্তাবিত ও সম্ভাব্য সামঞ্জস্যপূর্ণ পণ্য আগে দেখানো হচ্ছে। চূড়ান্ত সামঞ্জস্যের জন্য প্রকৌশল যাচাই প্রয়োজন।",
  "Close product selector": "পণ্য নির্বাচন বন্ধ করুন",
  "Planning target": "পরিকল্পিত লক্ষ্য",
  "Selected": "নির্বাচিত",
  "Use This Product →": "এই পণ্যটি ব্যবহার করুন →",
  "Details": "বিস্তারিত",
  "Desh Solar • Bangladesh": "দেশ সোলার • বাংলাদেশ",
  "POWERING BANGLADESH FORWARD.": "বাংলাদেশকে এগিয়ে নিচ্ছে সৌরবিদ্যুৎ।",
  "Home appliance profile": "বাসার যন্ত্রপাতির প্রোফাইল",
  "Office / business load profile": "অফিস / ব্যবসার লোড প্রোফাইল",
  "Factory / industrial load profile": "কারখানা / শিল্পের লোড প্রোফাইল",
  "Agriculture / irrigation load profile": "কৃষি / সেচ লোড প্রোফাইল",
  "Filling station load profile": "ফিলিং স্টেশনের লোড প্রোফাইল",
  "Custom / mixed project load profile": "কাস্টম / মিশ্র প্রকল্পের লোড প্রোফাইল",
  "Cooling & Comfort": "শীতলীকরণ ও আরাম",
  "Home & Kitchen": "বাসা ও রান্নাঘর",
  "Electronics": "ইলেকট্রনিক্স",
  "Utilities": "অন্যান্য সুবিধা",
  "Climate & Lighting": "শীতলীকরণ ও আলোকসজ্জা",
  "Office & IT": "অফিস ও আইটি",
  "Facility Loads": "স্থাপনার অন্যান্য লোড",
  "Production & Motors": "উৎপাদন ও মোটর",
  "Control & Office": "নিয়ন্ত্রণ ও অফিস",
  "Other Process Loads": "অন্যান্য যন্ত্রপাতি",
  "Pumps & Motors": "পাম্প ও মোটর",
  "Farm Operations": "খামারের কার্যক্রম",
  "Monitoring & Support": "পর্যবেক্ষণ ও সহায়তা",
  "Forecourt & Operations": "ফোরকোর্ট ও পরিচালনা",
  "Lighting & Security": "আলোকসজ্জা ও নিরাপত্তা",
  "Office & Comfort": "অফিস ও আরাম",
  "Other Loads": "অন্যান্য লোড",
  "Common Loads": "সাধারণ লোড",
  "IT & Security": "আইটি ও নিরাপত্তা",
  "Heavy Loads": "ভারী লোড",
  "Custom Load Blocks": "নিজস্ব লোড ব্লক",
  "Ceiling Fan": "সিলিং ফ্যান",
  "1 Ton AC": "১ টন এসি",
  "1.5 Ton AC": "১.৫ টন এসি",
  "2 Ton AC": "২ টন এসি",
  "LED Light": "এলইডি বাতি",
  "LED High-Bay Light": "এলইডি হাই-বে বাতি",
  "Canopy / Forecourt Light": "ক্যানোপি / ফোরকোর্ট বাতি",
  "Refrigerator": "ফ্রিজ",
  "Microwave": "মাইক্রোওয়েভ",
  "Geyser": "গিজার",
  "Water Purifier": "পানি বিশুদ্ধকরণ যন্ত্র",
  "Washing Machine": "ওয়াশিং মেশিন",
  "Television": "টেলিভিশন",
  "Router / ONU": "রাউটার / ONU",
  "Laptop": "ল্যাপটপ",
  "Desktop PC": "ডেস্কটপ পিসি",
  "Monitor": "মনিটর",
  "Printer / Copier": "প্রিন্টার / কপিয়ার",
  "Small Server / NAS": "ছোট সার্ভার / NAS",
  "CCTV / NVR System": "সিসিটিভি / NVR সিস্টেম",
  "Water Dispenser": "পানি সরবরাহ যন্ত্র",
  "Illuminated Signage": "আলোকিত সাইনবোর্ড",
  "POS / Control Terminal": "POS / কন্ট্রোল টার্মিনাল",
  "Water Pump": "পানির পাম্প",
  "1.5 HP Pump": "১.৫ HP পাম্প",
  "3 HP Pump": "৩ HP পাম্প",
  "5.5 HP Pump": "৫.৫ HP পাম্প",
  "2 HP Motor": "২ HP মোটর",
  "5 HP Motor": "৫ HP মোটর",
  "10 HP Motor": "১০ HP মোটর",
  "Industrial Ventilation Fan": "শিল্পের ভেন্টিলেশন ফ্যান",
  "Air Compressor": "এয়ার কম্প্রেসর",
  "Welding Machine": "ওয়েল্ডিং মেশিন",
  "Machinery Load Block": "যন্ত্রপাতির লোড ব্লক",
  "Small Cold Room / Freezer": "ছোট কোল্ডরুম / ফ্রিজার",
  "Farm / Shed Ventilation Fan": "খামার / শেড ভেন্টিলেশন ফ্যান",
  "Fuel Dispenser": "জ্বালানি সরবরাহ যন্ত্র",
  "Other Load Block — 500W": "অন্যান্য লোড ব্লক — ৫০০ W",
  "Other Load Block — 1kW": "অন্যান্য লোড ব্লক — ১ kW",
  "Other Load Block — 5kW": "অন্যান্য লোড ব্লক — ৫ kW",
  "Essential Backup": "জরুরি ব্যাকআপ",
  "Family Home": "পারিবারিক বাসা",
  "Home + AC": "বাসা + এসি",
  "Small Office": "ছোট অফিস",
  "Retail Shop": "দোকান",
  "IT Office": "আইটি অফিস",
  "Light Workshop": "ছোট ওয়ার্কশপ",
  "Motor Plant": "মোটর স্থাপনা",
  "Shift Support": "শিফট সহায়তা",
  "Farm + Cold Room": "খামার + কোল্ডরুম",
  "Essential Station": "জরুরি স্টেশন",
  "Full Operations": "সম্পূর্ণ পরিচালনা",
  "Critical Backup": "গুরুত্বপূর্ণ ব্যাকআপ",
  "Basic Mixed": "সাধারণ মিশ্র",
  "Mixed Commercial": "মিশ্র বাণিজ্যিক",
  "Heavy Mixed": "ভারী মিশ্র",
  "Panel selection needed": "প্যানেল নির্বাচন প্রয়োজন",
  "Inverter selection needed": "ইনভার্টার নির্বাচন প্রয়োজন",
  "Battery selection needed": "ব্যাটারি নির্বাচন প্রয়োজন",
  "PV capacity covered": "সোলার ক্ষমতার লক্ষ্য পূরণ",
  "PV array below target": "প্যানেল ক্ষমতা লক্ষ্যের নিচে",
  "Inverter class covered": "ইনভার্টারের ক্ষমতা যথেষ্ট",
  "Inverter below planning class": "ইনভার্টারের ক্ষমতা কম",
  "Storage target covered": "ব্যাটারি লক্ষ্যমাত্রা পূরণ",
  "Storage below target": "ব্যাটারি লক্ষ্যমাত্রার নিচে",
  "Technical review": "কারিগরি পর্যালোচনা",
  "Storage option": "ব্যাটারি বিকল্প",
  "Array option": "সোলার প্যানেল বিকল্প",
  "Not selected": "নির্বাচিত নয়",
  "Add energy and roof inputs to calculate a panel planning count.": "প্যানেলের সংখ্যা হিসাব করতে বিদ্যুৎ ব্যবহার ও ছাদের তথ্য দিন।",
  "Residential Hybrid System": "আবাসিক হাইব্রিড সোলার সিস্টেম",
  "Commercial Hybrid Solar System": "বাণিজ্যিক হাইব্রিড সোলার সিস্টেম",
  "Industrial Solar System": "শিল্পকারখানার সোলার সিস্টেম",
  "Agricultural Solar System": "কৃষি সোলার সিস্টেম",
  "Residential loads with comfort, kitchen, electronics and utility equipment. Add only the appliances that need solar or backup.": "বাসার আরাম, রান্নাঘর, ইলেকট্রনিক্স ও অন্যান্য যন্ত্রের লোড। শুধু সোলার বা ব্যাকআপে চালানোর প্রয়োজন এমন যন্ত্র যোগ করুন।",
  "Common residential comfort loads.": "বাসায় ব্যবহৃত সাধারণ আরামদায়ক যন্ত্র।",
  "Kitchen and household utility loads.": "রান্নাঘর ও গৃহস্থালির অন্যান্য যন্ত্র।",
  "Entertainment, internet and personal computing.": "বিনোদন, ইন্টারনেট ও ব্যক্তিগত কম্পিউটার।",
  "Water and other occasional household loads.": "পানি ও গৃহস্থালির মাঝে মাঝে ব্যবহৃত যন্ত্র।",
  "Define property loads → backup hours → roof potential → electricity context → verify inverter, battery and PV compatibility.": "স্থাপনার লোড → ব্যাকআপের সময় → ছাদের সম্ভাবনা → বিদ্যুৎ ব্যবহার → ইনভার্টার, ব্যাটারি ও সোলার সামঞ্জস্য যাচাই।",
  "Essential loads → startup surge → backup hours → inverter + storage architecture.": "জরুরি লোড → চালুর সময় অতিরিক্ত লোড → ব্যাকআপের সময় → ইনভার্টার ও ব্যাটারি পরিকল্পনা।",
  "Pump rating → operating hours → solar window → irrigation system architecture.": "পাম্পের ক্ষমতা → কাজের সময় → সূর্যালোকের সময় → সেচের সিস্টেম পরিকল্পনা।",
  "No estimated storage requirement": "ব্যাটারির আনুমানিক চাহিদা নেই",
  "Storage target not established": "ব্যাটারির লক্ষ্য নির্ধারিত হয়নি",
  "Add loads and backup hours to calculate the storage target.": "ব্যাটারির লক্ষ্য নির্ধারণ করতে যন্ত্রের লোড ও ব্যাকআপের সময় যোগ করুন।",
  "System preview": "সিস্টেমের প্রিভিউ",
  "Step 1 of 7": "ধাপ ১ / ৭",
  "Step 2 of 7": "ধাপ ২ / ৭",
  "Step 3 of 7": "ধাপ ৩ / ৭",
  "Step 4 of 7": "ধাপ ৪ / ৭",
  "Step 5 of 7": "ধাপ ৫ / ৭",
  "Step 6 of 7": "ধাপ ৬ / ৭",
  "Step 7 of 7": "ধাপ ৭ / ৭",
  "Panel selection": "প্যানেল নির্বাচন",
  "Battery selection": "ব্যাটারি নির্বাচন",
  "Inverter selection": "ইনভার্টার নির্বাচন",
  "Solar + load + battery": "সোলার + লোড + ব্যাটারি",
  "PV": "সোলার প্যানেল",
  "System": "সিস্টেম",
  "Planning summary": "পরিকল্পনার সারসংক্ষেপ",
  "Monthly units": "মাসিক ইউনিট",
  "Solar planning preview": "সোলার পরিকল্পনার প্রিভিউ",
  "Current system": "বর্তমান সিস্টেম",
  "Planning panels": "পরিকল্পিত প্যানেল",
  "Estimated peak power": "আনুমানিক সর্বোচ্চ ক্ষমতা",
  "Total selected products": "মোট নির্বাচিত পণ্য",
  "Selected product cost": "নির্বাচিত পণ্যের মূল্য",
  "View product →": "পণ্য দেখুন →"
};

// Additional generated labels and explanations from Phase 5G browser QA.
const builderV4Extra: Record<string, string> = {
  "Residential Hybrid System": "আবাসিক হাইব্রিড সোলার সিস্টেম",
  "Commercial Hybrid System": "বাণিজ্যিক হাইব্রিড সোলার সিস্টেম",
  "Residential loads with comfort, kitchen, electronics and utility equipment. Add only the appliances that need solar or backup.": "বাসার আরাম, রান্নাঘর, ইলেকট্রনিক্স ও অন্যান্য যন্ত্রের লোড। শুধু সোলার বা ব্যাকআপে চালাতে চান এমন যন্ত্র নির্বাচন করুন।",
  "Common residential comfort loads.": "বাসায় ব্যবহৃত সাধারণ আরামদায়ক যন্ত্রের লোড।",
  "Kitchen and household utility loads.": "রান্নাঘর ও গৃহস্থালির যন্ত্রপাতির লোড।",
  "Storage target not established": "ব্যাটারির সংরক্ষণ লক্ষ্য নির্ধারিত হয়নি",
  "Add loads and backup hours to calculate the storage target.": "ব্যাটারির প্রয়োজনীয় ধারণক্ষমতা হিসাব করতে যন্ত্রের লোড ও ব্যাকআপ সময় দিন।",
  "Current planning path": "বর্তমান পরিকল্পনার ধাপ",
  "Define property loads → backup hours → roof potential → electricity context → verify inverter, battery and PV compatibility.": "স্থাপনার লোড → ব্যাকআপ সময় → ছাদের সক্ষমতা → বিদ্যুৎ ব্যবহার → ইনভার্টার, ব্যাটারি ও সোলার প্যানেলের সামঞ্জস্য যাচাই।",
  "Home load profile": "বাসার লোড প্রোফাইল",
  "Residential load profile": "বাসার যন্ত্রপাতির প্রোফাইল",
  "Cooling & Comfort": "শীতলীকরণ ও আরাম",
  "Home & Kitchen": "বাসা ও রান্নাঘর",
  "Estimated usable area": "আনুমানিক ব্যবহারযোগ্য আয়তন",
  "Roof capacity limit": "ছাদের সর্বোচ্চ সৌর ক্ষমতা",
  "Energy-sized array": "বিদ্যুৎ চাহিদাভিত্তিক সোলার প্যানেল",
  "Panels selected": "নির্বাচিত প্যানেল",
};

const bnDigits = "০১২৩৪৫৬৭৮৯";
function digits(value: string): string {
  return value.replace(/[0-9]/g, (digit) => bnDigits[Number(digit)]);
}

function translate(value: string): string {
  const exact = builderV4Extra[value] ?? bengali[value];
  if (exact) return exact;

  // Only localize clearly numeric *display text*. Do not alter product names,
  // model numbers, SKU strings, form values, or the actual calculation data.
  if (/^Step [0-9]+ of 7$/.test(value)) {
    return digits(value.replace("Step ", "ধাপ ").replace(" of 7", " / ৭"));
  }
  if (/^Step [0-9]+ •/.test(value)) return digits(value.replace(/^Step /, "ধাপ "));
  if (/^[0-9]+(?:\.[0-9]+)?\s*hours?$/.test(value)) {
    return digits(value.replace(/hours?$/, "ঘণ্টা"));
  }
  if (/^[0-9]+(?:\.[0-9]+)?\s*h$/.test(value)) {
    return digits(value.replace(/h$/, "ঘণ্টা"));
  }
  if (/^[0-9]+(?:\.[0-9]+)?\s*panels?$/.test(value)) {
    return digits(value.replace(/panels?$/, "প্যানেল"));
  }
  // Keep official units in Latin script: W, kW, kWp, kWh, HP, sq ft.
  if (/^[৳\s0-9.,%×+\-/]+(?:\s*(?:W|kW|kWp|kWh|kWh\/day|kWh\/month|kWh\/year|Wh|HP|sq ft|hours?|h|panels?|class|\/mo|\/month))?(?:\s*\/\s*[0-9]+)?$/i.test(value)) {
    return digits(value)
      .replace(/\bhours?\b/g, "ঘণ্টা")
      .replace(/\bpanels?\b/g, "প্যানেল")
      .replace(/\bclass\b/g, "শ্রেণি");
  }
  if (/^[0-9]+(?:\.[0-9]+)?%\s*daytime$/.test(value)) {
    return digits(value.replace("daytime", "দিনের ব্যবহার"));
  }
  if (/^[0-9]+(?:\.[0-9]+)?\s*(?:kW|kWp|kWh)\s*class$/i.test(value)) {
    return digits(value.replace("class", "শ্রেণি"));
  }
  // Dynamic comparison messages are generated after product selection.
  const compare = value.match(/^([\d.,]+) (kWp|kWh|kW) selected vs ([\d.,]+) \2 planning (target|class)\.$/);
  if (compare) {
    return `${digits(compare[1])} ${compare[2]} নির্বাচিত; পরিকল্পনার লক্ষ্য ${digits(compare[3])} ${compare[2]}।`;
  }
  const area = value.match(/^([\d.,]+) sq ft estimated usable area • ([\d.,]+)% of ([\d.,]+) sq ft$/);
  if (area) {
    return `আনুমানিক ব্যবহারযোগ্য আয়তন ${digits(area[1])} sq ft • মোট ${digits(area[3])} sq ft-এর ${digits(area[2])}%`;
  }
  return value;
}

type TrackedText = { source: string; shown: string };
type TrackedAttr = { source: string; shown: string };

/**
 * Translates React-rendered text nodes and harmless UI attributes only.
 * It never modifies input values, select option values, numeric state, or API data.
 * The MutationObserver handles wizard steps, dynamic messages, and portals.
 */
export function useBuildYourSystemDomTranslations(
  rootRef: RefObject<HTMLDivElement | null>,
  locale: "en" | "bn",
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const seen = new WeakMap<Text, TrackedText>();
    const attributes = new WeakMap<Element, Map<string, TrackedAttr>>();
    let processing = false;

    function visitText(node: Text) {
      const raw = node.nodeValue ?? "";
      if (!raw.trim()) return;
      const previous = seen.get(node);
      const source = previous && raw === previous.shown ? previous.source : raw;
      const leading = source.match(/^\s*/)?.[0] ?? "";
      const trailing = source.match(/\s*$/)?.[0] ?? "";
      const core = source.trim();
      // Never rewrite model identifiers or numeric technical quantities.
      const display = locale === "bn" ? leading + translate(core) + trailing : source;
      seen.set(node, { source, shown: display });
      if (raw !== display) node.nodeValue = display;
    }

    function visitElement(el: Element) {
      if (el.matches("script,style,svg,code")) return;
      // Translate options' visible labels, NEVER their value attribute.
      for (const name of ["placeholder", "title", "aria-label"]) {
        const current = el.getAttribute(name);
        if (!current) continue;
        const existing = attributes.get(el) ?? new Map<string, TrackedAttr>();
        const previous = existing.get(name);
        const source = previous && current === previous.shown ? previous.source : current;
        const shown = locale === "bn" ? translate(source) : source;
        existing.set(name, { source, shown });
        attributes.set(el, existing);
        if (current !== shown) el.setAttribute(name, shown);
      }
    }

    function walk(start: Node) {
      if (start.nodeType === Node.TEXT_NODE) {
        visitText(start as Text);
        return;
      }
      if (start.nodeType !== Node.ELEMENT_NODE) return;
      const element = start as Element;
      if (element.matches("script,style,svg,code")) return;
      visitElement(element);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.nodeType === Node.TEXT_NODE) visitText(node as Text);
        else visitElement(node as Element);
      }
    }

    function apply(start: Node) {
      if (processing) return;
      processing = true;
      try { walk(start); } finally { processing = false; }
    }

    apply(root);
    const portalSelector = ".bysContactBackdrop, .bysPickerBackdrop";
    document.querySelectorAll(portalSelector).forEach(apply);
    const observer = new MutationObserver((mutations) => {
      if (processing) return;
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          apply(mutation.target);
        } else if (mutation.type === "attributes") {
          apply(mutation.target);
        } else {
          mutation.addedNodes.forEach(apply);
        }
      }
    });
    observer.observe(root, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["placeholder", "title", "aria-label"],
    });
    const portalObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData" || mutation.type === "attributes") {
          const parent = mutation.target.nodeType === Node.TEXT_NODE
            ? mutation.target.parentElement : mutation.target as Element;
          if (parent?.closest?.(portalSelector)) apply(mutation.target);
          continue;
        }
        mutation.addedNodes.forEach(node => {
          if (node.nodeType !== Node.ELEMENT_NODE) {
            if (node.parentElement?.closest(portalSelector)) apply(node);
            return;
          }
          const el = node as Element;
          if (el.matches(portalSelector) || el.closest(portalSelector)) apply(el);
          else el.querySelectorAll(portalSelector).forEach(apply);
        });
      }
    });
    portalObserver.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["placeholder", "title", "aria-label"],
    });
    return () => {
      observer.disconnect();
      portalObserver.disconnect();
      // Revert all mutated nodes before switching locales.
      seenReset(root, seen, attributes);
      document.querySelectorAll(portalSelector).forEach(el => seenReset(el, seen, attributes));
    };
  }, [rootRef, locale]);
}

function seenReset(
  root: Element,
  seen: WeakMap<Text, TrackedText>,
  attributes: WeakMap<Element, Map<string, TrackedAttr>>,
) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node as Text;
      const previous = seen.get(text);
      if (previous && text.nodeValue === previous.shown) text.nodeValue = previous.source;
    } else {
      const el = node as Element;
      const mapped = attributes.get(el);
      if (!mapped) continue;
      mapped.forEach((data, name) => {
        if (el.getAttribute(name) === data.shown) el.setAttribute(name, data.source);
      });
    }
  }
}

/**
 * Presentation-only Bengali number overlays for native type=number inputs.
 * Native input value, type, min/max/step, focus editing and React onChange are
 * never modified. In focused fields ASCII remains visible for safe editing.
 */
export function useBuildYourSystemNumberOverlays(
  rootRef: RefObject<HTMLDivElement | null>,
  locale: "en" | "bn",
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || locale !== "bn") return;
    const overlays = new Map<HTMLInputElement, {
      label: HTMLSpanElement;
      parent: HTMLElement;
      oldPosition: string;
      oldColor: string;
      oldWebkitTextFillColor: string;
    }>();
    let scheduled = false;
    let disposed = false;

    function reposition(input: HTMLInputElement, label: HTMLSpanElement, parent: HTMLElement) {
      const p = parent.getBoundingClientRect();
      const r = input.getBoundingClientRect();
      label.style.left = `${r.left - p.left + parent.scrollLeft}px`;
      label.style.top = `${r.top - p.top + parent.scrollTop}px`;
      label.style.width = `${r.width}px`;
      label.style.height = `${r.height}px`;
      const style = getComputedStyle(input);
      label.style.padding = style.padding;
      label.style.font = style.font;
      label.style.lineHeight = style.lineHeight;
      label.style.textAlign = style.textAlign;
    }

    function refresh() {
      scheduled = false;
      if (disposed || !root) return;
      const inputs = new Set(root.querySelectorAll<HTMLInputElement>('input[type="number"]'));
      document.querySelectorAll<HTMLElement>('.bysContactBackdrop,.bysPickerBackdrop')
        .forEach(portal => portal.querySelectorAll<HTMLInputElement>('input[type="number"]')
          .forEach(input => inputs.add(input)));
      for (const [input, overlay] of overlays) {
        if (inputs.has(input) && input.isConnected && input.parentElement === overlay.parent) continue;
        overlay.label.remove();
        input.style.color = overlay.oldColor;
        input.style.webkitTextFillColor = overlay.oldWebkitTextFillColor;
        overlay.parent.style.position = overlay.oldPosition;
        overlays.delete(input);
      }
      for (const input of inputs) {
        const parent = input.parentElement;
        if (!parent) continue;
        if (!overlays.has(input)) {
          const label = document.createElement('span');
          label.className = 'bysBnNumberDisplay';
          label.setAttribute('aria-hidden','true');
          label.style.cssText = 'position:absolute;display:flex;align-items:center;pointer-events:none;z-index:2;white-space:nowrap;overflow:hidden;box-sizing:border-box;color:#f6faff;background:transparent;';
          const oldPosition = parent.style.position;
          const oldColor = input.style.color;
          const oldWebkitTextFillColor = input.style.webkitTextFillColor;
          if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
          parent.appendChild(label);
          overlays.set(input, {label,parent,oldPosition,oldColor,oldWebkitTextFillColor});
        }
        const overlay = overlays.get(input)!;
        const visible = document.activeElement !== input && input.value !== '';
        overlay.label.style.display = visible ? 'flex' : 'none';
        input.style.color = visible ? 'transparent' : overlay.oldColor;
        input.style.webkitTextFillColor = visible ? 'transparent' : overlay.oldWebkitTextFillColor;
        overlay.label.textContent = digits(input.value);
        reposition(input, overlay.label, parent);
      }
    }
    function schedule() {
      if (disposed || scheduled) return;
      scheduled = true;
      requestAnimationFrame(refresh);
    }
    refresh();
    const observer = new MutationObserver(schedule);
    observer.observe(root, {subtree:true,childList:true,characterData:true});
    const portalObserver = new MutationObserver(schedule);
    portalObserver.observe(document.body, {subtree:false,childList:true});
    document.addEventListener('focusin',schedule,true);
    document.addEventListener('focusout',schedule,true);
    document.addEventListener('input',schedule,true);
    document.addEventListener('change',schedule,true);
    window.addEventListener('resize',schedule);
    window.addEventListener('scroll',schedule,true);
    return () => {
      disposed = true;
      observer.disconnect();
      portalObserver.disconnect();
      document.removeEventListener('focusin',schedule,true);
      document.removeEventListener('focusout',schedule,true);
      document.removeEventListener('input',schedule,true);
      document.removeEventListener('change',schedule,true);
      window.removeEventListener('resize',schedule);
      window.removeEventListener('scroll',schedule,true);
      for (const [input, overlay] of overlays) {
        overlay.label.remove();
        input.style.color = overlay.oldColor;
        input.style.webkitTextFillColor = overlay.oldWebkitTextFillColor;
        overlay.parent.style.position = overlay.oldPosition;
      }
      overlays.clear();
    };
  }, [rootRef, locale]);
}
