"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { translatePackageDetail } from "@/components/i18n/PackageDetailText";
import type { Product } from "@/data/products";
import { getCustomerSystemPackageProfile } from "@/lib/products/systemPackage";

import styles from "./SystemPackageBreakdown.module.css";

type SystemPackageBreakdownProps = {
  product: Product;
};

export default function SystemPackageBreakdown({
  product,
}: SystemPackageBreakdownProps) {
  const profile = getCustomerSystemPackageProfile(product);
  const { locale } = useLocale();
  const loc = (text: string) => locale === "bn" ? translatePackageDetail(text) : text;
  const digits = (text: string) => locale === "bn" ? text.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]) : text;

  if (!profile) {
    return null;
  }

  return (
    <section className={styles.section}>
      <div className={styles.shell}>
        <div className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>
              {profile.isPump
                ? loc("YOUR SOLAR PUMP PACKAGE")
                : loc("YOUR COMPLETE SOLAR SYSTEM")}
            </span>

            <h2>{loc(profile.title)}</h2>
          </div>

          <p>{loc(profile.intro)}</p>
        </div>

        <div className={styles.factGrid}>
          {profile.facts.map((fact) => (
            <article key={fact.label}>
              <small>{loc(fact.label)}</small>
              <b>{loc(fact.value)}</b>
            </article>
          ))}
        </div>

        <div className={styles.componentGrid}>
          {profile.components.map((component) => (
            <article
              className={styles.componentCard}
              key={component.key}
            >
              <span className={styles.componentNumber}>
                {digits(component.number)}
              </span>

              <h3>{loc(component.title)}</h3>
              <strong>{loc(component.value)}</strong>
              <p>{loc(component.description)}</p>
            </article>
          ))}
        </div>

        <div className={styles.beforePanel}>
          <div>
            <small>{loc("BEFORE INSTALLATION")}</small>
            <h3>{loc("We finalize the system for your actual site.")}</h3>
          </div>

          <div className={styles.beforeList}>
            {profile.beforeInstallation.map((item, index) => (
              <div key={item}>
                <span>{digits(String(index + 1).padStart(2, "0"))}</span>
                <p>{loc(item)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.note}>
          {loc("Final component models and quantities may vary based on system design, site conditions and product availability.")}
        </div>
      </div>
    </section>
  );
}
