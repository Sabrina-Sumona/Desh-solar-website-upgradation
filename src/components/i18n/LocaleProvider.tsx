"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Locale = "en" | "bn";
type LocaleContextValue = { locale: Locale; setLocale: (next: Locale) => void; t: (english: string) => string };
const LocaleContext = createContext<LocaleContextValue | null>(null);
const STORAGE_KEY = "deshSolarLanguageV1";

// Translation keys are canonical English interface strings. Product names and factual
// specifications are deliberately excluded until reviewed catalog translation is ready.
const bangla: Record<string, string> = {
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
