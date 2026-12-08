"use client";

import Link from "next/link";
import { usePhase4HomeText } from "@/components/i18n/Phase4HomeText";

export default function FinalHomeCTA() {
  const t = usePhase4HomeText();
  return (
    <section
      className="finalHomeCTA"
      id="final-home-cta"
    >
      <div className="finalHomeCTAGlow finalHomeCTAGlowOne" />
      <div className="finalHomeCTAGlow finalHomeCTAGlowTwo" />

      <div className="finalHomeCTAInner">
        <div className="finalHomeCTAEyebrow">{t("Ready To Start?")}</div>

        <h2>
          <span>{t("PLAN YOUR")}</span>

          <span className="finalHomeCTAGreen">{t("SOLAR SYSTEM.")}</span>
        </h2>

        <p>{t("Start with a few simple choices, explore your requirements and continue toward a complete solar energy solution.")}</p>

        <div className="finalHomeCTAActions">
          {/*
            TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
            Re-enable after Build Your System approval.

          <Link
            href="/build-your-system"
            className="finalHomeCTAPrimary"
          >{t("Build Your System")}<span aria-hidden="true">
              →
            </span>
          </Link>
          */}

          <Link
            href="/contact"
            className="finalHomeCTASecondary"
          >{t("Talk to Desh Solar")}<span aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
      </div>

      <div className="finalHomeCTABottomLine">
        <span>{t("DESH SOLAR")}</span>

        <i aria-hidden="true" />

        <span>{t("Complete Solar Energy Solutions")}</span>
      </div>
    </section>
  );
}