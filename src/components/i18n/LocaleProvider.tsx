"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Locale = "en" | "bn";
type LocaleContextValue = { locale: Locale; setLocale: (next: Locale) => void; t: (english: string) => string };
const LocaleContext = createContext<LocaleContextValue | null>(null);
const STORAGE_KEY = "deshSolarLanguageV1";

// Translation keys are canonical English interface strings. Product names and factual
// specifications are deliberately excluded until reviewed catalog translation is ready.
const bangla: Record<string, string> = {
  "All Products": "সব পণ্য",
  "Solar Panel": "সোলার প্যানেল",
  "Solar Inverter": "সোলার ইনভার্টার",
  "Battery": "ব্যাটারি",
  "Complete Systems": "সম্পূর্ণ সিস্টেম",
  "Complete System / Pump": "সম্পূর্ণ সিস্টেম / পাম্প",
  "Home": "বাসা",
  "Business": "ব্যবসা",
  "Industrial": "শিল্প",
  "Backup": "ব্যাকআপ",
  "Portable": "বহনযোগ্য",
  "Agriculture": "কৃষি",
  "Any application": "যেকোনো ব্যবহার",
  "CURRENT PRICE": "বর্তমান মূল্য",
  "Quick View": "দ্রুত দেখুন",
  "Compare": "তুলনা করুন",
  "Selected ✓": "নির্বাচিত ✓",
  "View Package Details →": "প্যাকেজের বিস্তারিত দেখুন →",
  "View Product Details →": "পণ্যের বিস্তারিত দেখুন →",
  "Add for Quote +": "দর জানতে যোগ করুন +",
  "Add to Cart +": "কার্টে যোগ করুন +",
  "Remove": "সরান",
  "in cart": "কার্টে আছে",
  "selected for quote": "দর জানার জন্য নির্বাচিত",
  "Desh Solar Packages": "দেশ সোলার প্যাকেজসমূহ",
  "Desh Solar Products": "দেশ সোলার পণ্যসমূহ",
  "Complete solar packages.": "সম্পূর্ণ সোলার প্যাকেজ।",
  "Solar products.": "সোলার পণ্যসমূহ।",
  "Complete solar systems and solar pump packages — browse ready-made configurations for different energy requirements.": "বিভিন্ন বিদ্যুৎ চাহিদার জন্য প্রস্তুত সোলার সিস্টেম ও সোলার পাম্প প্যাকেজ দেখুন।",
  "Panels, inverters, batteries, IPS / UPS, portable power, controllers, cables and protection devices — browse individual solar products below.": "সোলার প্যানেল, ইনভার্টার, ব্যাটারি, আইপিএস / ইউপিএস, পোর্টেবল পাওয়ার, কন্ট্রোলার, কেবল ও সুরক্ষা সরঞ্জাম দেখুন।",
  "Package Catalogue": "প্যাকেজ ক্যাটালগ",
  "Product Catalogue": "পণ্যের ক্যাটালগ",
  "Browse packages.": "প্যাকেজ দেখুন।",
  "Browse products.": "পণ্য দেখুন।",
  "Browse complete configurations. Open a package for its system details.": "সম্পূর্ণ প্যাকেজগুলো দেখুন। বিস্তারিত জানতে প্যাকেজ খুলুন।",
  "Browse quickly. Open a product for full specifications and system details.": "সহজে পণ্য দেখুন। সম্পূর্ণ বৈশিষ্ট্য ও বিস্তারিত জানতে পণ্য খুলুন।",
  "Filters": "ফিল্টার",
  "Package Filters": "প্যাকেজ ফিল্টার",
  "Product Filters": "পণ্য ফিল্টার",
  "Search packages, system size or application…": "প্যাকেজ, সিস্টেমের ক্ষমতা বা ব্যবহার খুঁজুন…",
  "Search products, brands or capacity…": "পণ্য, ব্র্যান্ড বা ক্ষমতা খুঁজুন…",
  "All brands": "সব ব্র্যান্ড",
  "Featured": "নির্বাচিত",
  "Price: low to high": "মূল্য: কম থেকে বেশি",
  "Price: high to low": "মূল্য: বেশি থেকে কম",
  "Capacity / power high first": "ক্ষমতা: বেশি থেকে কম",
  "shown": "দেখানো হচ্ছে",
  "Showing": "দেখানো হচ্ছে",
  "of": "মোট",
  "products_count": "টি পণ্য",
  "NO MATCH": "কোনো মিল নেই",
  "No packages match these filters.": "এই ফিল্টারে কোনো প্যাকেজ পাওয়া যায়নি।",
  "No products match these filters.": "এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি।",
  "Reset filters": "ফিল্টার রিসেট করুন",
  "Previous": "আগের",
  "Next": "পরের",
  "Products": "পণ্যসমূহ", "Solar Products": "সোলার পণ্যসমূহ",
  "Solar Panels": "সোলার প্যানেল", "Inverters": "ইনভার্টার", "Batteries": "ব্যাটারি",
  "IPS / UPS": "আইপিএস / ইউপিএস", "Portable Power": "পোর্টেবল পাওয়ার",
  "Components & Protection": "যন্ত্রাংশ ও সুরক্ষা",
  "Packages": "প্যাকেজসমূহ", "Projects": "প্রকল্পসমূহ", "About Us": "আমাদের সম্পর্কে",
  "Contact Us": "যোগাযোগ করুন", "Engineering Lab": "ইঞ্জিনিয়ারিং ল্যাব",
  "Customer Support": "গ্রাহক সহায়তা", "Build Your System": "আপনার সিস্টেম তৈরি করুন",
  "Upgraded Solar Features": "উন্নত সোলার সুবিধাসমূহ", "Cart": "কার্ট",
  "CART": "কার্ট", "Added to Cart": "কার্টে যোগ হয়েছে", "Removed from Cart": "কার্ট থেকে সরানো হয়েছে",
  "Search products...": "পণ্য খুঁজুন...", "Search products": "পণ্য খুঁজুন",
  "View all matching products": "সব মিলে যাওয়া পণ্য দেখুন",
  "No matching products": "কোনো মিলযুক্ত পণ্য পাওয়া যায়নি",
  "Try a product name, brand, category or capacity.": "পণ্যের নাম, ব্র্যান্ড, বিভাগ বা ক্ষমতা দিয়ে খুঁজুন।",
  "Reliable solar products and complete energy solutions for homes, businesses, industries and projects across Bangladesh.": "বাংলাদেশজুড়ে বাড়ি, ব্যবসা, শিল্প ও প্রকল্পের জন্য নির্ভরযোগ্য সোলার পণ্য এবং সম্পূর্ণ জ্বালানি সমাধান।",
  "For us, reliable service comes before business.": "আমাদের কাছে ব্যবসার আগে নির্ভরযোগ্য সেবা।",
  "Quick Links": "দ্রুত লিংক", "Head Office": "প্রধান কার্যালয়", "FAQ": "সাধারণ প্রশ্ন",
  "© 2026 Desh Solar. All rights reserved. Website by GAMEViZ.": "© ২০২৬ দেশ সোলার। সর্বস্বত্ব সংরক্ষিত। ওয়েবসাইট: GAMEViZ।"
};

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setState] = useState<Locale>("en");
  useEffect(() => {
    try { if (window.localStorage.getItem(STORAGE_KEY) === "bn") setState("bn"); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const setLocale = (next: Locale) => {
    setState(next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* storage unavailable */ }
  };
  const value = useMemo<LocaleContextValue>(() => ({
    locale, setLocale, t: (english) => locale === "bn" ? (bangla[english] ?? english) : english,
  }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
