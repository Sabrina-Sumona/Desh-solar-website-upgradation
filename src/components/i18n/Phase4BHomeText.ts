"use client";

import { useCallback } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Fixed UI copy only. Brand/model/technical data are never mutated.
const bn: Record<string, string> = {
  "The Bigger Picture": "বৃহত্তর উদ্যোগ",
  "POWERING": "এগিয়ে চলেছে",
  "BANGLADESH": "বাংলাদেশ",
  "FORWARD.": "সৌরশক্তিতে।",
  "Our clean-energy footprint reaches all over Bangladesh. The highlighted spots are our project regions.": "বাংলাদেশের বিভিন্ন অঞ্চলে আমাদের পরিচ্ছন্ন জ্বালানি উদ্যোগ রয়েছে। মানচিত্রের চিহ্নিত স্থানগুলো প্রকল্পের অঞ্চল নির্দেশ করে।",
  "Explore Project Regions": "প্রকল্পের অঞ্চল দেখুন",
  "Project Regions": "প্রকল্পের অঞ্চল",
  "Highlighted across Bangladesh": "বাংলাদেশজুড়ে চিহ্নিত অঞ্চল",
  "Bangladesh map with highlighted Desh Solar project regions": "দেশ সোলারের প্রকল্প অঞ্চল চিহ্নিত বাংলাদেশের মানচিত্র",
  "Engineering Lab": "ইঞ্জিনিয়ারিং ল্যাব",
  "Explore the numbers": "বিদ্যুৎ উৎপাদনের হিসাব",
  "behind solar.": "বুঝে নিন।",
  "Try a quick solar generation preview, then continue to the full engineering tools for detailed planning.": "সোলার বিদ্যুৎ উৎপাদনের একটি প্রাথমিক হিসাব দেখুন, তারপর বিস্তারিত পরিকল্পনার জন্য ইঞ্জিনিয়ারিং টুল ব্যবহার করুন।",
  "Open Engineering Lab": "ইঞ্জিনিয়ারিং ল্যাব খুলুন",
  "SOLAR SYSTEM SIZE": "সোলার সিস্টেমের ক্ষমতা",
  "EST. DAILY GENERATION": "আনুমানিক দৈনিক উৎপাদন",
  "EST. MONTHLY GENERATION": "আনুমানিক মাসিক উৎপাদন",
  "Simplified planning estimate only. Actual generation varies with location, shading, orientation, weather, equipment and system design.": "এটি পরিকল্পনার জন্য প্রাথমিক হিসাব মাত্র। স্থান, ছায়া, প্যানেলের অবস্থান, আবহাওয়া, সরঞ্জাম ও নকশার কারণে প্রকৃত উৎপাদন ভিন্ন হতে পারে।",
  "Explore Engineering Tools": "ইঞ্জিনিয়ারিং টুল দেখুন",
  "4.5 Sun Hours": "৪.৫ ঘণ্টা রোদ",
  "82% Efficiency": "৮২% দক্ষতা",
  "Solar system size": "সোলার সিস্টেমের ক্ষমতা",
  "Featured Projects": "নির্বাচিত প্রকল্প",
  "Solar in": "সৌরশক্তির",
  "action.": "বাস্তব প্রয়োগ।",
  "Explore solar applications across residential, commercial, industrial, agricultural, filling-station and off-grid environments.": "বাড়ি, ব্যবসা, শিল্প, কৃষি, ফিলিং স্টেশন এবং অফ-গ্রিড পরিবেশে সোলার ব্যবহারের উদাহরণ দেখুন।",
  "View All Projects": "সব প্রকল্প দেখুন",
  "View Project": "প্রকল্প দেখুন",
  "Featured solar project categories. The showcase moves automatically. Click and drag, or swipe, to explore manually.": "সোলার প্রকল্পের ধরন। তালিকাটি স্বয়ংক্রিয়ভাবে চলে; মাউস দিয়ে টেনে বা সোয়াইপ করে দেখুন।",
  "Project details will be updated with verified Desh Solar project information.": "দেশ সোলারের যাচাইকৃত প্রকল্প তথ্য দিয়ে বিস্তারিত হালনাগাদ করা হবে।",
  "Auto-moving · drag or swipe anytime": "স্বয়ংক্রিয়ভাবে চলছে · টেনে বা সোয়াইপ করে দেখুন",
  "Solar Technology Brands": "সোলার প্রযুক্তির ব্র্যান্ড",
  "Solar technology brands": "সোলার প্রযুক্তির ব্র্যান্ড",
  "Residential Solar": "আবাসিক সোলার",
  "Residential": "আবাসিক",
  "Solar solutions designed around household energy needs.": "বাড়ির বিদ্যুৎ চাহিদা অনুযায়ী পরিকল্পিত সোলার সমাধান।",
  "Commercial Solar": "বাণিজ্যিক সোলার",
  "Commercial": "বাণিজ্যিক",
  "Solar energy solutions for offices, businesses and commercial spaces.": "অফিস, ব্যবসা ও বাণিজ্যিক স্থাপনার জন্য সোলার বিদ্যুৎ সমাধান।",
  "Industrial Solar": "শিল্পকারখানার সোলার",
  "Industrial": "শিল্প",
  "Engineering-focused solar solutions for larger operational loads.": "বড় পরিচালনাগত বিদ্যুৎ চাহিদার জন্য প্রকৌশলভিত্তিক সোলার সমাধান।",
  "Agriculture Solar": "কৃষিকাজে সোলার",
  "Agriculture": "কৃষি",
  "Solar applications planned around agricultural and field energy requirements.": "কৃষি ও মাঠপর্যায়ের বিদ্যুৎ চাহিদা অনুযায়ী পরিকল্পিত সোলার ব্যবস্থা।",
  "Filling Station Solar": "ফিলিং স্টেশনের সোলার",
  "Filling Station": "ফিলিং স্টেশন",
  "Solar solutions for filling-station and service-site energy requirements.": "ফিলিং স্টেশন ও সেবাকেন্দ্রের বিদ্যুৎ চাহিদার জন্য সোলার সমাধান।",
  "Off-Grid Solar": "অফ-গ্রিড সোলার",
  "Off-Grid": "অফ-গ্রিড",
  "Independent solar energy solutions for locations requiring off-grid operation.": "বিদ্যুৎ গ্রিডের বাইরে স্বতন্ত্রভাবে চালানোর উপযোগী সোলার ব্যবস্থা।"
};

export function useHome4BText() {
  const { locale } = useLocale();
  return useCallback((english: string) => locale === "bn" ? (bn[english] ?? english) : english, [locale]);
}
