"use client";

import Image from "next/image";
import Link from "next/link";
import { usePhase4HomeText } from "@/components/i18n/Phase4HomeText";
import { useLocale } from "@/components/i18n/LocaleProvider";

type TechnologyItem = {
  title: string;
  icon: string;
  role: string;
  description: string;
  image: string;
  alt: string;
};

const TECHNOLOGY_ITEMS: TechnologyItem[] = [
  {
    title: "Solar Panel",
    icon: "☀",
    role: "Generation",
    description:
      "Captures sunlight and converts it into DC electrical energy.",
    image:
      "/assets/technology/solar-panel.jpg",
    alt:
      "Solar panel",
  },

  {
    title: "Inverter",
    icon: "↯",
    role:
      "Conversion + Management",
    description:
      "Converts solar DC power into usable AC electricity and manages system energy.",
    image:
      "/assets/technology/inverter.jpg",
    alt:
      "Solar inverter",
  },

  {
    title: "Battery",
    icon: "▣",
    role: "Storage",
    description:
      "Stores available energy so it can be used later when required.",
    image:
      "/assets/technology/battery.jpg",
    alt:
      "Solar battery",
  },

  {
    title:
      "Protection & Distribution",
    icon: "◎",
    role:
      "Safety + Delivery",
    description:
      "Protects, connects and distributes electrical power throughout the system.",
    image:
      "/assets/technology/protection-distribution.jpg",
    alt:
      "Protection and distribution equipment",
  },
];

export default function TechnologyStack() {
  const t = usePhase4HomeText();
  const { locale } = useLocale();
  const isBn = locale === "bn";
  return (
    <section
      className="technologyStack"
      id="technology-stack"
    >
      <div className="technologyStackGlow technologyStackGlowOne" />
      <div className="technologyStackGlow technologyStackGlowTwo" />

      <div className="technologyStackInner">
        {/* ================================================
            HEADER
            ================================================ */}

        <div className="technologyStackHeader">
          <div>
            <div className="technologyStackEyebrow">{t("System Technology")}</div>

            {isBn ? (
              <h2 style={{ fontSize: "clamp(2.8rem, 6.3vw, 5.6rem)", lineHeight: 0.96, letterSpacing: "-0.03em" }}>
                প্রযুক্তি যা চালায়

                <br />

                <span>আপনার সোলার সিস্টেম।</span>
              </h2>
            ) : (
              <h2>{t("The technology behind")}<br />

                <span>{t("your solar system.")}</span>
              </h2>
            )}
          </div>

          <div className="technologyStackHeaderCopy">
            <p>{t("A complete solar energy system works through several technologies working together from generation to safe electricity delivery.")}</p>
          </div>
        </div>

        {/* ================================================
            TECHNOLOGY CARDS
            ================================================ */}

        <div className="technologyStackFlow">
          {TECHNOLOGY_ITEMS.map(
            (item, index) => (
              <div
                className="technologyStackFlowItem"
                key={t(item.title)}
              >
                <article className="technologyCard">
                  {/* IMAGE */}

                  <div className="technologyCardMedia">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      className="technologyCardImage"
                      sizes="
                        (max-width: 720px) 100vw,
                        (max-width: 1100px) 50vw,
                        25vw
                      "
                    />

                    <div className="technologyCardMediaOverlay" />

                    <span
                      className="technologyIcon"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  </div>

                  {/* CONTENT */}

                  <div className="technologyCardBody">
                    <small>
                      {t(item.role)}
                    </small>

                    <h3>
                      {t(item.title)}
                    </h3>

                    <p>
                      {t(item.description)}
                    </p>
                  </div>
                </article>

                {/* CONNECTOR */}

                {index <
                  TECHNOLOGY_ITEMS.length -
                    1 && (
                  <div
                    className="technologyConnector"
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
            SYSTEM PATH
            ================================================ */}

        <div className="technologySystemPath">
          <small>{t("COMPLETE SYSTEM PATH")}</small>

          <div>
            <span>{t("Sunlight")}</span>

            <b>
              →
            </b>

            <span>{t("Generation")}</span>

            <b>
              →
            </b>

            <span>{t("Conversion")}</span>

            <b>
              ↕
            </b>

            <span>{t("Storage")}</span>

            <b>
              →
            </b>

            <span>{t("Distribution")}</span>

            <b>
              →
            </b>

            <span>{t("Loads")}</span>
          </div>
        </div>

        {/* ================================================
            FOOTER / CTA
            ================================================ */}

        <div className="technologyStackFooter">
          <div>
            <small>{t("WANT TO GO DEEPER?")}</small>

            {/*
              PHASE 2 COPY — restore when Engineering Lab is re-enabled.
            <strong>{t("Explore products or use Desh Solar&apos;s engineering tools.")}</strong>
            */}
            <strong>{t("Explore Desh Solar&apos;s solar technology and product catalogue.")}</strong>
          </div>

          <div className="technologyStackActions">
            <Link
              href="/products"
              className="technologyPrimaryAction"
            >{t("Explore Products")}<span aria-hidden="true">
                →
              </span>
            </Link>

            {/*
              TEMPORARILY HIDDEN FOR INITIAL PRODUCTION RELEASE — PHASE 2 FEATURE
              Re-enable after Engineering Lab approval.

            <Link
              href="/engineering-lab"
              className="technologySecondaryAction"
            >{t("Engineering Tools")}<span aria-hidden="true">
                ↗
              </span>
            </Link>
            */}
          </div>
        </div>
      </div>
    </section>
  );
}