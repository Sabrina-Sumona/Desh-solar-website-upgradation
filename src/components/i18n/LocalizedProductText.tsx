"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

/** Display-only localization. Keeps the server-rendered product data unchanged. */
export default function LocalizedProductText({value, price = false}: {value: string; price?: boolean}) {
  const {locale,t} = useLocale();
  if (locale !== "bn") return <>{value}</>;
  if (price) return <>{value.replace(/^Tk\s*/i, "৳ ").replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)])}</>;
  const packageTitle = value.match(/^(\d+(?:\.\d+)?\s*kW\s*\/\s*\d+(?:\.\d+)?\s*kWh\s*\(\s*\d+(?:\.\d+)?C\s*\))\s+Off-Grid Hybrid Solar Power System$/i);
  if (packageTitle) {
    const rating = packageTitle[1].replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
    return <>{rating} অফ-গ্রিড হাইব্রিড সোলার পাওয়ার সিস্টেম</>;
  }

  const packageLabels: Record<string, string> = {
    "COMPLETE SYSTEM": "সম্পূর্ণ সিস্টেম",
    "Complete System": "সম্পূর্ণ সিস্টেম",
    "Combo Package": "কম্বো প্যাকেজ",
    "COMBO PACKAGE": "কম্বো প্যাকেজ",
    "Large Backup": "বড় ব্যাকআপ",
    "Pump Package": "পাম্প প্যাকেজ",
    "Other": "অন্যান্য",
  };
  return <>{packageLabels[value] ?? t(value)}</>;
}
