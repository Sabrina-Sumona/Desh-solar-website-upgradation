"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";

/** Display-only localization. Keeps the server-rendered product data unchanged. */
export default function LocalizedProductText({value, price = false}: {value: string; price?: boolean}) {
  const {locale,t} = useLocale();
  if (locale !== "bn") return <>{value}</>;
  if (price) return <>{value.replace(/^Tk\s*/i, "৳ ").replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)])}</>;
  return <>{t(value)}</>;
}
