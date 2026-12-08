"use client";

import Link from "next/link";
import { usePhase4HomeText } from "@/components/i18n/Phase4HomeText";
import { useLocale } from "@/components/i18n/LocaleProvider";

type JourneyStep = {
  id: string;
  title: string;
  description: string;
};

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: "01",
    title: "Discover",
    description:
      "Explore solar options, products, projects and system possibilities.",
  },
  {
    id: "02",
    title: "Plan",
    description:
      "Define your property, energy goal and backup requirement.",
  },
  {
    id: "03",
    title: "Engineer",
    description:
      "Review loads, generation, storage and system requirements.",
  },
  {
    id: "04",
    title: "Select",
    description:
      "Choose the suitable products and system components.",
  },
  {
    id: "05",
    title: "Install",
    description:
      "Move from system planning toward professional implementation.",
  },
  {
    id: "06",
    title: "Support",
    description:
      "Continue with maintenance, assistance and customer support.",
  },
];

export default function CustomerJourney() {
  const t = usePhase4HomeText();
  const { locale } = useLocale();
  const isBn = locale === "bn";
  return (
    <section
      className="customerJourney"
      id="customer-journey"
    >
      <div className="customerJourneyInner">
        {/* ================================================
            HEADER
            ================================================ */}

        <div className="customerJourneyHeader">
          <div>
            <div className="customerJourneyEyebrow">{t("Your Solar Journey")}</div>

            {isBn ? (
              <h2 style={{ fontSize: "clamp(2.9rem, 6.8vw, 5.8rem)", lineHeight: 0.95, letterSpacing: "-0.03em" }}>
                প্রথম ভাবনা থেকে

                <br />

                <span>দীর্ঘমেয়াদি সহায়তা।</span>
              </h2>
            ) : (
              <h2>{t("From first idea to")}<br />

                <span>{t("long-term support.")}</span>
              </h2>
            )}
          </div>

          <p>{t("A clear path from understanding your requirement to planning, implementation and ongoing support.")}</p>
        </div>

        {/* ================================================
            JOURNEY
            ================================================ */}

        <div className="customerJourneyTrack">
          {JOURNEY_STEPS.map(
            (step, index) => (
              <div
                className="customerJourneyItem"
                key={step.id}
              >
                <article className="customerJourneyCard">
                  <span className="customerJourneyNumber">
                    {step.id}
                  </span>

                  <h3>
                    {t(step.title)}
                  </h3>

                  <p>
                    {t(step.description)}
                  </p>
                </article>

                {index <
                  JOURNEY_STEPS.length -
                    1 && (
                  <div
                    className="customerJourneyConnector"
                    aria-hidden="true"
                  >
                    <span />

                    <b>
                      →
                    </b>
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {/* ================================================
            FOOTER
            ================================================ */}

        <div className="customerJourneyFooter">
          <div>
            <small>{t("START WHERE YOU ARE")}</small>

            <strong>{t("Explore first, or begin planning your system now.")}</strong>
          </div>

          <div className="customerJourneyActions">
            <Link
              href="/products"
              className="customerJourneySecondary"
            >{t("Explore Products")}<span aria-hidden="true">
                ↗
              </span>
            </Link>

            {/*
              TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
              Re-enable after Build Your System approval.

            <Link
              href="/build-your-system"
              className="customerJourneyPrimary"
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