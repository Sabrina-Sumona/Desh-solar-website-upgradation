"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";


// DESHSOLAR_DETAIL_TITLE_V1: title-only display localization, never mutates catalog data.
function localizeDetailTitle(value: string): string {
  const substitutions: Array<[RegExp, string]> = [
    [/\bGermany\s+Cell\b/gi, "\u099c\u09be\u09b0\u09cd\u09ae\u09be\u09a8\u09bf \u09b8\u09c7\u09b2"],
    [/\bPortable\s+Solar\s+Panel\b/gi, "\u09aa\u09cb\u09b0\u09cd\u099f\u09c7\u09ac\u09b2 \u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
    [/\bFoldable\s+Solar\s+Panel\b/gi, "\u09ad\u09be\u0981\u099c\u09af\u09cb\u0997\u09cd\u09af \u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
    [/\bSolar\s+Panel\b/gi, "\u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
    [/\bHybrid\s+Solar\s+Inverter\b/gi, "\u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1 \u09b8\u09cb\u09b2\u09be\u09b0 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
    [/\bSolar\s+Inverter\b/gi, "\u09b8\u09cb\u09b2\u09be\u09b0 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
    [/\bLithium\s+Battery\b/gi, "\u09b2\u09bf\u09a5\u09bf\u09af\u09bc\u09be\u09ae \u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
    [/\bSolar\s+Charge\s+Controller\b/gi, "\u09b8\u09cb\u09b2\u09be\u09b0 \u099a\u09be\u09b0\u09cd\u099c \u0995\u09a8\u09cd\u099f\u09cd\u09b0\u09cb\u09b2\u09be\u09b0"],
    [/\bOff-Grid\b/gi, "\u0985\u09ab-\u0997\u09cd\u09b0\u09bf\u09a1"],
    [/\bHybrid\b/gi, "\u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1"],
    [/\bMono\b/gi, "\u09ae\u09a8\u09cb"],
    [/\bSolar\b/gi, "\u09b8\u09cb\u09b2\u09be\u09b0"],
    [/\bPanel\b/gi, "\u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
    [/\bInverter\b/gi, "\u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
    [/\bBattery\b/gi, "\u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
    // DESHSOLAR_DETAIL_IPS_V2: display-only phrases, original product metadata unchanged.
    [/\bLithium\s+IPS\b/gi, "\u09b2\u09bf\u09a5\u09bf\u09af\u09bc\u09be\u09ae IPS"],
    [/\bCombo\s+Package\b/gi, "\u0995\u09ae\u09cd\u09ac\u09cb \u09aa\u09cd\u09af\u09be\u0995\u09c7\u099c"],
    [/\bComplete\s+Solution\b/gi, "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09ae\u09be\u09a7\u09be\u09a8"],
    [/\bRouter\b/gi, "\u09b0\u09be\u0989\u099f\u09be\u09b0"],
    [/\bLight\b/gi, "\u09b2\u09be\u0987\u099f"],
    [/\bFan\b/gi, "\u09ab\u09cd\u09af\u09be\u09a8"],
    [/\bLithium\b/gi, "\u09b2\u09bf\u09a5\u09bf\u09af\u09bc\u09be\u09ae"],
    [/\bComplete\b/gi, "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3"],
    [/\bCombo\b/gi, "\u0995\u09ae\u09cd\u09ac\u09cb"],
    [/\bPackage\b/gi, "\u09aa\u09cd\u09af\u09be\u0995\u09c7\u099c"],
    [/\bWith\b/gi, "\u09b8\u09b9"],
  ];
  let display = value;
  for (const [pattern, translation] of substitutions) display = display.replace(pattern, translation);
  // Localize quantities in titles (e.g. 4 Fan + 5 Light), never numeric model identifiers.
  display = display.replace(/\b(\d+)(?=\s+(?:\u09ab\u09cd\u09af\u09be\u09a8|\u09b2\u09be\u0987\u099f))/g,
    (n) => n.replace(/[0-9]/g, (d) => "\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef"[Number(d)]));
  // Convert numeric ratings only; do not alter embedded alphanumeric model IDs.
  display = display.replace(/\b\d+(?:\.\d+)?(?=(?:kWh|kW|W|V|HP)\b)/g,
    (number) => number.replace(/[0-9]/g, (digit) => "\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef"[Number(digit)]));
  return display;
}

/** Display-only localization. Keeps the server-rendered product data unchanged. */
export default function LocalizedProductText({value, price = false, productTitle = false, rating = false}: {value: string; price?: boolean; productTitle?: boolean; rating?: boolean}) {
  const {locale,t} = useLocale();
  if (locale !== "bn") return <>{value}</>;
  if (price) return <>{value.replace(/^Tk\s*/i, "৳ ").replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)])}</>;
  const packageTitle = value.match(/^(\d+(?:\.\d+)?\s*kW\s*\/\s*\d+(?:\.\d+)?\s*kWh\s*\(\s*\d+(?:\.\d+)?C\s*\))\s+Off-Grid Hybrid Solar Power System$/i);
  if (packageTitle) {
    const rating = packageTitle[1].replace(/[0-9]/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
    return <>{rating} অফ-গ্রিড হাইব্রিড সোলার পাওয়ার সিস্টেম</>;
  }

  // DESHSOLAR_RELATED_ROLE_LABELS_V4: localized rating is presentation-only; retain W/kW/kWh units.
  if (rating) {
    return <>{value.replace(/[0-9]/g, (digit) => "\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef"[Number(digit)])}</>;
  }
  if (productTitle) return <>{localizeDetailTitle(value)}</>;

  const packageLabels: Record<string, string> = {
    "COMPLETE SYSTEM": "সম্পূর্ণ সিস্টেম",
    "Complete System": "সম্পূর্ণ সিস্টেম",
    "Combo Package": "কম্বো প্যাকেজ",
    "COMBO PACKAGE": "কম্বো প্যাকেজ",
    "Large Backup": "বড় ব্যাকআপ",
    "Pump Package": "পাম্প প্যাকেজ",
    "Other": "অন্যান্য",
    "PV Generation": "সৌরবিদ্যুৎ উৎপাদন",
    "Solar Projects": "সোলার প্রকল্প",
    "Solar Package": "\u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u0995\u09c7\u099c",
    "Complete Solution": "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09ae\u09be\u09a7\u09be\u09a8",
    "System Planning": "\u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae \u09aa\u09b0\u09bf\u0995\u09b2\u09cd\u09aa\u09a8\u09be",
    // DESHSOLAR_DETAIL_ROLE_GUIDANCE_V2 - display-only translations.
    "Compact PV": "\u099b\u09cb\u099f \u0986\u0995\u09be\u09b0\u09c7\u09b0 \u09b8\u09cc\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2",
    "Outdoor": "\u09ac\u09be\u0987\u09b0\u09c7\u09b0 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0",
    "Panel quantity should be selected from the target system size, available installation area, inverter limits and site conditions.": "\u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2\u09c7\u09b0 \u09b8\u0982\u0996\u09cd\u09af\u09be \u09a8\u09bf\u09b0\u09cd\u09a7\u09be\u09b0\u09a3 \u0995\u09b0\u09a4\u09c7 \u0995\u09be\u0999\u09cd\u0995\u09cd\u09b7\u09bf\u09a4 \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae\u09c7\u09b0 \u0995\u09cd\u09b7\u09ae\u09a4\u09be, \u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09c7\u09b0 \u099c\u09a8\u09cd\u09af \u0989\u09aa\u09b2\u09ac\u09cd\u09a7 \u099c\u09be\u09df\u0997\u09be, \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0\u09c7\u09b0 \u09b8\u09c0\u09ae\u09be \u098f\u09ac\u0982 \u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09be\u09b0 \u09aa\u09b0\u09bf\u09ac\u09c7\u09b6 \u09ac\u09bf\u09ac\u09c7\u099a\u09a8\u09be \u0995\u09b0\u09c1\u09a8\u0964",
    "Confirm the exact model datasheet, electrical ratings, physical dimensions, mounting method and compatibility with the selected inverter before installation.": "\u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09c7\u09b0 \u0986\u0997\u09c7 \u09a8\u09bf\u09b0\u09cd\u09a6\u09bf\u09b7\u09cd\u099f \u09ae\u09a1\u09c7\u09b2\u09c7\u09b0 \u09a1\u09c7\u099f\u09be\u09b6\u09bf\u099f, \u09ac\u09c8\u09a6\u09cd\u09af\u09c1\u09a4\u09bf\u0995 \u09b0\u09c7\u099f\u09bf\u0982, \u09aa\u09cd\u09b0\u0995\u09c3\u09a4 \u09ae\u09be\u09aa, \u09ae\u09be\u0989\u09a8\u09cd\u099f\u09bf\u0982 \u09aa\u09a6\u09cd\u09a7\u09a4\u09bf \u098f\u09ac\u0982 \u09a8\u09bf\u09b0\u09cd\u09ac\u09be\u099a\u09bf\u09a4 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0\u09c7\u09b0 \u09b8\u0999\u09cd\u0997\u09c7 \u09b8\u09be\u09ae\u099e\u09cd\u099c\u09b8\u09cd\u09af \u09af\u09be\u099a\u09be\u0987 \u0995\u09b0\u09c1\u09a8\u0964",
    // DESHSOLAR_PRODUCT_ROLE_BN_V1 — display-only; original product metadata unchanged.
    "This product sits at the generation stage. Its job is to produce solar electricity before conversion, storage or direct use.": "\u098f\u0987 \u09aa\u09a3\u09cd\u09af\u099f\u09bf \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce \u0989\u09ce\u09aa\u09be\u09a6\u09a8\u09c7\u09b0 \u09a7\u09be\u09aa\u09c7 \u0995\u09be\u099c \u0995\u09b0\u09c7\u0964 \u098f\u099f\u09bf \u09b8\u09cb\u09b2\u09be\u09b0 \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce \u0989\u09ce\u09aa\u09be\u09a6\u09a8 \u0995\u09b0\u09c7, \u09af\u09be \u09b0\u09c2\u09aa\u09be\u09a8\u09cd\u09a4\u09b0, \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3 \u09ac\u09be \u09b8\u09b0\u09be\u09b8\u09b0\u09bf \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0\u09c7\u09b0 \u0986\u0997\u09c7 \u09a4\u09c8\u09b0\u09bf \u09b9\u09df\u0964",
    "Home": "\u09ac\u09be\u09b8\u09be",
    "Portable": "\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af",
    // DESHSOLAR_SYSTEM_GUIDANCE_BN_V3 — labels only. Keep catalog data unchanged.
    "Complete Solar System": "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09cb\u09b2\u09be\u09b0 \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae",
    "This is a complete-system package rather than one isolated component, so it spans multiple stages of the energy path.": "\u098f\u099f\u09bf \u098f\u0995\u099f\u09bf \u098f\u0995\u0995 \u09af\u09a8\u09cd\u09a4\u09cd\u09b0\u09be\u0982\u09b6 \u09a8\u09af\u09bc; \u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09cb\u09b2\u09be\u09b0 \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae\u09c7\u09b0 \u09aa\u09cd\u09af\u09be\u0995\u09c7\u099c, \u09af\u09be \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce \u09aa\u09cd\u09b0\u09ac\u09be\u09b9\u09c7\u09b0 \u098f\u0995\u09be\u09a7\u09bf\u0995 \u09a7\u09be\u09aa \u099c\u09c1\u09a1\u09bc\u09c7 \u0995\u09be\u099c \u0995\u09b0\u09c7\u0964",
    "Business": "\u09ac\u09cd\u09af\u09ac\u09b8\u09be",
    "Industrial": "\u09b6\u09bf\u09b2\u09cd\u09aa",
    "Backup": "\u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa",
    "Complete-system suitability should be checked against actual connected load, energy use, backup target, installation conditions and final component configuration.": "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae\u099f\u09bf \u0989\u09aa\u09af\u09c1\u0995\u09cd\u09a4 \u0995\u09bf \u09a8\u09be \u09a4\u09be \u09b8\u0982\u09af\u09c1\u0995\u09cd\u09a4 \u09b2\u09cb\u09a1, \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0, \u09aa\u09cd\u09b0\u09af\u09bc\u09cb\u099c\u09a8\u09c0\u09af\u09bc \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa \u09b8\u09ae\u09af\u09bc, \u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09be\u09b0 \u0985\u09ac\u09b8\u09cd\u09a5\u09be \u0993 \u099a\u09c2\u09a1\u09bc\u09be\u09a8\u09cd\u09a4 \u09af\u09a8\u09cd\u09a4\u09cd\u09b0\u09be\u0982\u09b6\u09c7\u09b0 \u09b8\u09ae\u09a8\u09cd\u09ac\u09af\u09bc \u0985\u09a8\u09c1\u09af\u09be\u09af\u09bc\u09c0 \u09af\u09be\u099a\u09be\u0987 \u0995\u09b0\u09c1\u09a8\u0964",
    "Confirm the final bill of materials, component models, installation scope, protection devices, cable sizing and commissioning requirements with Desh Solar.": "\u09a6\u09c7\u09b6 \u09b8\u09cb\u09b2\u09be\u09b0\u09c7\u09b0 \u09b8\u0999\u09cd\u0997\u09c7 \u099a\u09c2\u09a1\u09bc\u09be\u09a8\u09cd\u09a4 \u0989\u09aa\u0995\u09b0\u09a3 \u09a4\u09be\u09b2\u09bf\u0995\u09be, \u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u09af\u09a8\u09cd\u09a4\u09cd\u09b0\u09be\u0982\u09b6\u09c7\u09b0 \u09ae\u09a1\u09c7\u09b2, \u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09c7\u09b0 \u09aa\u09b0\u09bf\u09a7\u09bf, \u09b8\u09c1\u09b0\u0995\u09cd\u09b7\u09be \u09af\u09a8\u09cd\u09a4\u09cd\u09b0, \u0995\u09c7\u09ac\u09b2\u09c7\u09b0 \u09ae\u09be\u09aa \u098f\u09ac\u0982 \u099a\u09be\u09b2\u09c1 \u0995\u09b0\u09be\u09b0 \u09aa\u09b0\u09c0\u0995\u09cd\u09b7\u09be\u09b0 \u09aa\u09cd\u09b0\u09af\u09bc\u09cb\u099c\u09a8\u09c0\u09af\u09bc\u09a4\u09be \u09a8\u09bf\u09b6\u09cd\u099a\u09bf\u09a4 \u0995\u09b0\u09c1\u09a8\u0964",
  };
  // DESHSOLAR_ROLE_TAG_STEPS_V2: tolerant UI-label lookup only, never mutate product metadata.
  const normalizedLabel = value.trim().toLocaleLowerCase("en");
  if (normalizedLabel === "home") return <>{"\u09ac\u09be\u09b8\u09be"}</>;
  if (normalizedLabel === "portable") return <>{"\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af"}</>;
  if (/^0[1-4]$/.test(value)) {
    const digits = "\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef";
    return <>{value.replace(/[0-9]/g, (digit) => digits[Number(digit)])}</>;
  }
  // DESHSOLAR_RELATED_ROLE_LABELS_V4: existing label dictionary may be called with mixed casing/spacing.
  const matchedLabel = Object.keys(packageLabels).find(
    (label) => label.trim().toLowerCase() === normalizedLabel
  );
  return <>{packageLabels[value] ?? (matchedLabel ? packageLabels[matchedLabel] : t(value))}</>;
}
