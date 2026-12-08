"use client";
import { useLocale } from "./LocaleProvider";
export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  return (
    <div className="deshLanguageSwitcher" role="group" aria-label="Website language">
      <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
      <span aria-hidden="true">/</span>
      <button type="button" lang="bn" aria-pressed={locale === "bn"} onClick={() => setLocale("bn")}>বাংলা</button>
    </div>
  );
}
