"use client";

import Link from "next/link";
import { usePhase4HomeText } from "@/components/i18n/Phase4HomeText";
import { useLocale } from "@/components/i18n/LocaleProvider";

type Reason = {
  icon: string;
  title: string;
  description: string;
};

const REASONS: Reason[] = [
  {
    icon: "◎",
    title: "System-Led Planning",
    description:
      "Start with the energy requirement, then work toward the right system architecture and equipment.",
  },
  /*
   * TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
   * Re-enable after Engineering Lab approval.
  {
    icon: "⌁",
    title: "Engineering Tools",
    description:
      "Use practical planning tools to explore generation, backup, inverter sizing and other system considerations.",
  },
   */
  {
    icon: "↯",
    title: "Complete Solar Ecosystem",
    description:
      "Explore solar panels, inverters, batteries and supporting system components in one connected experience.",
  },
  {
    icon: "◉",
    title: "Support Beyond Selection",
    description:
      "Move from product exploration and system planning toward consultation, installation and customer support.",
  },
];

export default function WhyDeshSolar() {
  const t = usePhase4HomeText();
  const { locale } = useLocale();
  const isBn = locale === "bn";
  return (
    <section
      className="whyDeshSolar"
      id="why-desh-solar"
    >
      <div className="whyDeshSolarGlow whyDeshSolarGlowOne" />
      <div className="whyDeshSolarGlow whyDeshSolarGlowTwo" />

      <div className="whyDeshSolarInner">
        {/* ================================================
            HEADER
            ================================================ */}

        <div className="whyDeshSolarHeader">
          <div>
            <div className="whyDeshSolarEyebrow">{t("Why Desh Solar")}</div>

            {isBn ? (
              <h2 style={{ fontSize: "clamp(2.9rem, 6.7vw, 5.9rem)", lineHeight: 0.94, letterSpacing: "-0.03em" }}>
                শুধু বেছে নেওয়ার

                <br />

                চেয়েও বেশি

                <br />

                <span>সোলার সমাধান।</span>
              </h2>
            ) : (
              <h2>{t("More than choosing")}<br />

                <span>{t("solar equipment.")}</span>
              </h2>
            )}
          </div>

          <div className="whyDeshSolarHeaderCopy">
            <p>{t("A solar system works best when products, energy requirements and system planning are considered together.")}</p>

            <div className="whyDeshSolarTrustLine">
              <span aria-hidden="true" />

              <strong>{t("For us, reliable service comes before business.")}</strong>
            </div>
          </div>
        </div>

        {/* ================================================
            REASONS
            ================================================ */}

        <div className="whyDeshSolarGrid">
          {REASONS.map((reason) => (
            <article
              className="whyDeshSolarCard"
              key={t(reason.title)}
            >
              <span
                className="whyDeshSolarIcon"
                aria-hidden="true"
              >
                {reason.icon}
              </span>

              <h3>
                {t(reason.title)}
              </h3>

              <p>
                {t(reason.description)}
              </p>
            </article>
          ))}
        </div>

        {/* ================================================
            CTA
            ================================================ */}

        <div className="whyDeshSolarFooter">
          <div>
            <small>{t("READY TO CONTINUE?")}</small>

            <strong>{t("Explore Desh Solar or start planning your system.")}</strong>
          </div>

          <div className="whyDeshSolarActions">
            <Link
              href="/about"
              className="whyDeshSolarSecondary"
            >{t("About Desh Solar")}<span aria-hidden="true">
                ↗
              </span>
            </Link>

            {/*
              TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
              Re-enable after Build Your System approval.

            <Link
              href="/build-your-system"
              className="whyDeshSolarPrimary"
            >{t("Build Your System")}<span aria-hidden="true">
                →
              </span>
            </Link>
            */}
          </div>
        </div>
      </div>
    </section>
  );
}