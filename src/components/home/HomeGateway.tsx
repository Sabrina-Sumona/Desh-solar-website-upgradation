"use client";

import Link from "next/link";
import { usePhase4HomeText } from "@/components/i18n/Phase4HomeText";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function HomeGateway() {
  const t = usePhase4HomeText();
  const { locale } = useLocale();
  const isBn = locale === "bn";
  return (
    <section
      className="homeGateway"
      aria-labelledby="home-gateway-title"
    >
      {/* =====================================================
          BACKGROUND
          ===================================================== */}

      <div
        className="homeGatewayBackground"
        aria-hidden="true"
      >
        <video
          className="homeGatewayVideo"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
        >
          <source
            src="/assets/desh-solar-energy-flow.mp4"
            type="video/mp4"
          />
        </video>

        <div className="homeGatewayVideoShade" />
        <div className="homeGatewayAmbientGlow homeGatewayAmbientGlowLeft" />
        <div className="homeGatewayAmbientGlow homeGatewayAmbientGlowRight" />
        <div className="homeGatewayNoise" />
      </div>

      {/* =====================================================
          CONTENT
          ===================================================== */}

      <div className="homeGatewayInner">
        <div className="homeGatewayContent">
          {/* -------------------------------------------------
              TOP LABEL
              ------------------------------------------------- */}

          <div className="homeGatewayEyebrow">{t("DESH SOLAR")}<span aria-hidden="true">•</span>{t("COMPLETE SOLAR ENERGY SOLUTIONS")}</div>

          {/* -------------------------------------------------
              MAIN TITLE
              ------------------------------------------------- */}

          {isBn ? (
            <h1
              id="home-gateway-title"
              className="homeGatewayTitle"
              style={{ fontSize: "clamp(3.4rem, 8vw, 6.8rem)", lineHeight: 0.9, letterSpacing: "-0.035em" }}
            >
              <span className="homeGatewayTitleWhite">বিদ্যুৎ সমাধান</span>

              <br />

              <span className="homeGatewayTitleGreen">আপনার</span>

              <br />

              <span className="homeGatewayTitleGreen">জীবন ও কাজের</span>

              <br />

              <span className="homeGatewayTitleGreen">উপযোগী।</span>
            </h1>
          ) : (
            <h1
              id="home-gateway-title"
              className="homeGatewayTitle"
            >
              <span className="homeGatewayTitleWhite">{t("Energy designed")}</span>

              <br />

              <span className="homeGatewayTitleWhite">around</span>

              <span className="homeGatewayTitleGreen"> {t("the way")}</span>

              <br />

              <span className="homeGatewayTitleGreen">{t("you live and work.")}</span>
            </h1>
          )}

          {/* -------------------------------------------------
              DESCRIPTION
              ------------------------------------------------- */}

          <p className="homeGatewayDescription">{t("Explore solar products, understand the technology, plan a system and move from energy requirement to complete solar solution.")}</p>

          {/* -------------------------------------------------
              PRIMARY ACTIONS
              ------------------------------------------------- */}

          <div
            className="homeGatewayActions"
            aria-label="Solar planning actions"
          >
            {/*
              TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
              Re-enable after Build Your System approval.

            <Link
              href="/build-your-system"
              className="homeGatewayButton homeGatewayButtonPrimary"
            >
              <span>{t("Build Your System")}</span>

              <span
                className="homeGatewayButtonArrow"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
            */}

            <Link
              href="/products"
              className="homeGatewayButton"
            >
              <span>{t("Explore Products")}</span>

              <span
                className="homeGatewayButtonArrow"
                aria-hidden="true"
              >
                →
              </span>
            </Link>

            <Link
              href="/projects"
              className="homeGatewayButton"
            >
              <span>{t("View Projects")}</span>

              <span
                className="homeGatewayButtonArrow"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          </div>

          {/* =================================================
              SOLAR CAPABILITY STRIP
              ================================================= */}

          <div
            className="homeGatewayCapabilityGrid"
            aria-label="Desh Solar capabilities"
          >
            {/* PRODUCTS */}

            <Link
              href="/products"
              className="homeGatewayCapability"
            >
              <div className="homeGatewayCapabilityLabel">{t("PRODUCTS")}</div>

              <div className="homeGatewayCapabilityValue">{t("Panels")}<span aria-hidden="true"> • </span>{t("Inverters")}<span aria-hidden="true"> • </span>{t("Batteries")}<span aria-hidden="true"> • </span>{t("Systems")}</div>
            </Link>

            {/* ENGINEERING */}

            {/*
              TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
              Re-enable after Engineering Lab approval.

            <Link
              href="/engineering-lab"
              className="homeGatewayCapability"
            >
              <div className="homeGatewayCapabilityLabel">{t("ENGINEERING")}</div>

              <div className="homeGatewayCapabilityValue">{t("Load")}<span aria-hidden="true"> • </span>{t("Backup")}<span aria-hidden="true"> • </span>
                PV
                <span aria-hidden="true"> • </span>{t("Compatibility")}</div>
            </Link>
            */}

            {/* SUPPORT */}

            <Link
              href="/customer-support"
              className="homeGatewayCapability"
            >
              <div className="homeGatewayCapabilityLabel">{t("SUPPORT")}</div>

              <div className="homeGatewayCapabilityValue">{t("Products")}<span aria-hidden="true"> • </span>{t("Systems")}<span aria-hidden="true"> • </span>{t("Warranty")}<span aria-hidden="true"> • </span>{t("Installation")}</div>
            </Link>
          </div>
        </div>

        {/* ===================================================
            ENERGY JOURNEY INDICATOR
            =================================================== */}

        <div className="homeGatewayJourney">
          <span
            className="homeGatewayJourneyLine"
            aria-hidden="true"
          />

          <span className="homeGatewayJourneyText">{t("EXPLORE THE ENERGY JOURNEY")}</span>

          <span
            className="homeGatewayJourneyArrow"
            aria-hidden="true"
          >
            ↓
          </span>
        </div>
      </div>
    </section>
  );
}