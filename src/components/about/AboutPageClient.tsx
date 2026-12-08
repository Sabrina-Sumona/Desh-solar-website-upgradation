"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAboutPageText } from "@/components/i18n/AboutPageText";
import { useLocale } from "@/components/i18n/LocaleProvider";
import "@/styles/about-bangla.css";
import "@/styles/about-bangla-details.css";

type CapabilityKey =
  | "products"
  | "systems"
  | "planning"
  | "installation"
  | "commissioning"
  | "support";

type CapabilityData = {
  kicker: string;
  title: string;
  text: string;
  checks: [string, string][];
  href: string;
  label: string;
};

const capabilities: Record<CapabilityKey, CapabilityData> = {
  products: {
    kicker: "SOLAR EQUIPMENT",
    title: "Start with the right component family.",
    text: "Panels, inverters, batteries, portable power and complete-system packages form the product layer. The correct choice still depends on the intended system architecture.",
    checks: [
      ["Typical question", "Which product class fits the energy requirement?"],
      ["Best next page", "Browse the catalogue, compare products, then open Product Details."],
    ],
    href: "/products",
    label: "Explore Products →",
  },
  systems: {
    kicker: "COMPLETE SOLAR SYSTEMS",
    title: "Products become useful when they work as one system.",
    text: "A complete solar solution connects PV generation, inverter capacity, battery storage, protection and the real site loads.",
    checks: [
      ["Typical question", "How much PV, inverter and storage should work together?"],
      ["Best next page", "Use Build Your System for a preliminary system profile."],
    ],
    href: "/build-your-system",
    label: "Build a System →",
  },
  planning: {
    kicker: "SYSTEM PLANNING",
    title: "Start with the requirement—not the product model.",
    text: "Load, surge, backup hours, roof area, phase and electricity use shape the preliminary architecture before final product selection.",
    checks: [
      ["Typical question", "What does this property actually need?"],
      ["Best next page", "Use the Engineering Lab and Build Your System together."],
    ],
    href: "/engineering-lab",
    label: "Open Engineering Lab →",
  },
  installation: {
    kicker: "INSTALLATION",
    title: "The site turns the design into a working system.",
    text: "Mounting, equipment placement, cable routes, protection, roof/site constraints and safe execution are part of the engineering result.",
    checks: [
      ["Typical question", "How does this design fit the real site?"],
      ["Best next page", "Explore project showcases for installation contexts."],
    ],
    href: "/projects",
    label: "Explore Projects →",
  },
  commissioning: {
    kicker: "COMMISSIONING",
    title: "A finished installation still needs verification.",
    text: "Commissioning confirms operating modes, system behaviour, protection and handover expectations before the system enters normal use.",
    checks: [
      ["Typical question", "Is the system operating as intended?"],
      ["Customer outcome", "A clear handover and support path."],
    ],
    href: "/customer-support",
    label: "See Support Path →",
  },
  support: {
    kicker: "TECHNICAL SUPPORT",
    title: "The customer journey continues after installation.",
    text: "Product, system, installation, warranty and troubleshooting needs should move into a structured support workflow rather than a generic contact form.",
    checks: [
      ["Typical question", "What product/system information should support receive?"],
      ["Best next page", "Use the guided Customer Support Center."],
    ],
    href: "/customer-support",
    label: "Open Customer Support →",
  },
};

const capabilityCards: Array<[CapabilityKey, string, string, string]> = [
  ["products", "01", "Solar Equipment", "Products and components"],
  ["systems", "02", "Complete Systems", "Integrated solar solutions"],
  ["planning", "03", "System Planning", "Load, backup and PV"],
  ["installation", "04", "Installation", "Site execution"],
  ["commissioning", "05", "Commissioning", "System verification"],
  ["support", "06", "Technical Support", "After-sales assistance"],
];

const bengaliNumerals = "০১২৩৪৫৬৭৮৯";
function localDigits(text: string, isBangla: boolean) {
  return isBangla ? text.replace(/\d/g, (d) => bengaliNumerals[Number(d)]) : text;
}

function AboutLocalizedLogo({ isBangla, small = false, priority = false }: { isBangla: boolean; small?: boolean; priority?: boolean }) {
  if (!isBangla) {
    return (
      <Image
        alt="Desh Solar"
        src="/assets/desh-solar-logo.png"
        width={small ? 360 : 520}
        height={small ? 120 : 180}
        priority={priority}
      />
    );
  }

  // Keep the ORIGINAL image's symbol (left side) and localize only its wordmark.
  // The clipping element hides the embedded English text in Bangla mode.
  const iconHeight = small ? 36 : 56;
  const iconWidth = small ? 32 : 46;
  return (
    <span
      aria-label="দেশ সোলার"
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: small ? 5 : 9, maxWidth: "100%", verticalAlign: "middle" }}
    >
      <span
        aria-hidden="true"
        style={{ position: "relative", display: "inline-block", flex: "0 0 auto", width: iconWidth, height: iconHeight, overflow: "hidden" }}
      >
        <Image
          alt=""
          src="/assets/desh-solar-logo.png"
          width={520}
          height={180}
          priority={priority}
          style={{ display: "block", width: "auto", maxWidth: "none", height: "100%", objectFit: "contain" }}
        />
      </span>
      <span
        style={{ display: "inline-flex", alignItems: "baseline", gap: "0.22em", whiteSpace: "nowrap", fontFamily: '"Noto Sans Bengali", "Hind Siliguri", sans-serif', fontWeight: 800, fontSize: small ? "clamp(0.96rem, 1.55vw, 1.35rem)" : "clamp(1.25rem, 2.5vw, 2.35rem)", lineHeight: 1.45, letterSpacing: 0 }}
      >
        <span style={{ color: "#56a4de" }}>দেশ</span>
        <span style={{ color: "#24a36e" }}>সোলার</span>
      </span>
    </span>
  );
}

export default function AboutPageClient() {
  const [activeCapability, setActiveCapability] =
    useState<CapabilityKey>("products");
  const active = capabilities[activeCapability];
  const t = useAboutPageText();
  const { locale } = useLocale();
  const isBangla = locale === "bn";
  const digits = (value: string) => localDigits(value, isBangla);

  return (
    <div className="aboutPrototype">
      <main className="demoPage aboutAdvancedPage">
        <section className="aboutCompactHero">
          <div className="aboutHeroCopy">
            <div className="demoEyebrow">{t("About Desh Solar")}</div>
            <h1>{t("Powering better")}{" "}<span>{t("energy decisions.")}</span>
            </h1>
            <p>{t("Desh Solar connects solar products, system planning, installation, commissioning and customer support into one complete solar-energy journey.")}</p>
          </div>

          <div className="aboutHeroMark">
            <AboutLocalizedLogo isBangla={isBangla} priority />
            <small>{t("PRODUCTS → ENGINEERING → SYSTEMS → SUPPORT")}</small>
          </div>
        </section>

        <section
          aria-label="Desh Solar capability pillars"
          className="aboutPillars"
        >
          <Link href="/products">
            <span>{digits("01")}</span>
            <b>{t("Solar Products")}</b>
            <small>{t("Panels, inverters, batteries and complete systems.")}</small>
          </Link>
          <Link href="/engineering-lab">
            <span>{digits("02")}</span>
            <b>{t("System Engineering")}</b>
            <small>{t("Load, backup, roof and architecture planning.")}</small>
          </Link>
          <Link href="/projects">
            <span>{digits("03")}</span>
            <b>{t("Installation & Commissioning")}</b>
            <small>{t("Project thinking from site study to handover.")}</small>
          </Link>
          <Link href="/customer-support">
            <span>{digits("04")}</span>
            <b>{t("After-Sales Support")}</b>
            <small>{t("Product, system and warranty assistance.")}</small>
          </Link>
        </section>

        <section className="aboutSection whoWeAre" id="who-we-are">
          <div className="whoVisual">
            <div className="whoVisualScene">
              <div className="whoSystemCard panel">
                <Image
                  alt="Solar panel"
                  src="/assets/products-real/jinko590.jpg"
                  width={500}
                  height={420}
                />
                <span>{t("Generation")}</span>
              </div>
              <div className="whoSystemCard inverter">
                <Image
                  alt="Solar inverter"
                  src="/assets/products-real/goodwe6.jpg"
                  width={500}
                  height={420}
                />
                <span>{t("Control")}</span>
              </div>
              <div className="whoSystemCard battery">
                <Image
                  alt="Lithium battery"
                  src="/assets/products-real/hithium16.webp"
                  width={500}
                  height={420}
                />
                <span>{t("Storage")}</span>
              </div>
            </div>
          </div>

          <div className="whoCopy">
            <div className="demoEyebrow">{t("Who We Are")}</div>
            <h2>{t("More than a solar equipment seller.")}</h2>
            <p>{t("Desh Solar’s public positioning covers solar products and complete solar-power solutions—from design and supply through installation and commissioning. The upgraded website reflects that full-system approach instead of treating every product as an isolated purchase.")}</p>
            <div className="whoFlow">
              <span>{t("SELECT")}</span><i>→</i><span>{t("DESIGN")}</span><i>→</i>
              <span>{t("SUPPLY")}</span><i>→</i><span>{t("INSTALL")}</span><i>→</i>
              <span>{t("COMMISSION")}</span><i>→</i><span>{t("SUPPORT")}</span>
            </div>
            <Link className="aboutInlineLink" href="/projects">{t("See solar systems in real-world contexts →")}</Link>
          </div>
        </section>

        <section className="aboutSection aboutCapabilities" id="what-we-do">
          <div className="aboutSectionHead">
            <div>
              <div className="demoEyebrow">{t("What We Do")}</div>
              <h2>{t("One company. Six connected capabilities.")}</h2>
              <p>{t("Choose a capability to see where it fits in the customer journey.")}</p>
            </div>
          </div>

          <div className="capabilityWorkspace">
            <div
              aria-label="Desh Solar capabilities"
              className="capabilityGrid"
              role="tablist"
            >
              {capabilityCards.map(([key, number, title, caption]) => (
                <button
                  key={key}
                  className={`capabilityCard${activeCapability === key ? " active" : ""}`}
                  onClick={() => setActiveCapability(key)}
                  role="tab"
                  aria-selected={activeCapability === key}
                  type="button"
                >
                  <span>{digits(number)}</span>
                  <b>{t(title)}</b>
                  <small>{t(caption)}</small>
                </button>
              ))}
            </div>

            <aside className="capabilityInspector" aria-live="polite">
              <small>{t(active.kicker)}</small>
              <h3>{t(active.title)}</h3>
              <p>{t(active.text)}</p>
              <div className="capChecks">
                {active.checks.map(([label, value]) => (
                  <div key={`${activeCapability}-${t(label)}`}>
                    <small>{t(label)}</small>
                    <b>{t(value)}</b>
                  </div>
                ))}
              </div>
              <Link href={active.href}>{t(active.label)}</Link>
            </aside>
          </div>
        </section>

        <section className="aboutSection productToSystem">
          <div className="aboutSectionHead">
            <div>
              <div className="demoEyebrow">{t("From Product to Energy System")}</div>
              <h2>{t("We don't look at products in isolation.")}</h2>
              <p>{t("Solar performance depends on how generation, conversion, storage, protection and site loads work together.")}</p>
            </div>
          </div>

          <div className="productSystemFlow">
            <Link className="systemFlowNode" href="/products">
              <span>▤</span><b>{t("Solar Panel")}</b><small>{t("Generation")}</small>
            </Link>
            <i>→</i>
            <Link className="systemFlowNode" href="/products">
              <span>↯</span><b>{t("Inverter")}</b><small>{t("Control")}</small>
            </Link>
            <i>↔</i>
            <Link className="systemFlowNode" href="/products">
              <span>▣</span><b>{t("Battery")}</b><small>{t("Storage")}</small>
            </Link>
            <i>→</i>
            <div className="systemFlowNode">
              <span>⛨</span><b>{t("Protection")}</b><small>{t("Safety layer")}</small>
            </div>
            <i>→</i>
            <Link className="systemFlowNode" href="/projects">
              <span>⌂</span><b>{t("Installation")}</b><small>{t("Site integration")}</small>
            </Link>
            <i>→</i>
            <Link className="systemFlowNode final" href="/build-your-system">
              <span>●</span><b>{t("Energy System")}</b><small>{t("Complete architecture")}</small>
            </Link>
          </div>

          <div className="systemPrinciples">
            <article><small>{t("LOAD")}</small><b>{t("What needs to run?")}</b><p>{t("Running load and surge define the power requirement.")}</p></article>
            <article><small>{t("BACKUP")}</small><b>{t("For how long?")}</b><p>{t("Load × time drives the storage requirement.")}</p></article>
            <article><small>{t("PV")}</small><b>{t("How much can the site generate?")}</b><p>{t("Roof, shading and energy goals shape the solar array.")}</p></article>
            <article><small>{t("COMPATIBILITY")}</small><b>{t("Will the components work together?")}</b><p>{t("Voltage, current, MPPT, BMS and phase need technical review.")}</p></article>
          </div>
        </section>

        <section className="aboutSection whoWeServe" id="who-we-serve">
          <div className="aboutSectionHead">
            <div>
              <div className="demoEyebrow">{t("Who We Serve")}</div>
              <h2>{t("Different sites need different energy strategies.")}</h2>
              <p>{t("Move directly from the company story into the project type closest to your requirement.")}</p>
            </div>
          </div>

          <div className="serveGrid">
            <Link href="/projects"><span>⌂</span><small>{t("Residential")}</small><b>{t("Homes & Backup")}</b><p>{t("Rooftop solar, home loads and essential backup.")}</p></Link>
            <Link href="/projects"><span>▦</span><small>{t("Commercial")}</small><b>{t("Business Energy")}</b><p>{t("Daytime consumption, cooling, IT and continuity.")}</p></Link>
            <Link href="/projects"><span>⚙</span><small>{t("Industrial")}</small><b>{t("Factories & Industry")}</b><p>{t("Three-phase loads, motors and project-scale systems.")}</p></Link>
            <Link href="/projects"><span>☀</span><small>{t("Agriculture")}</small><b>{t("Irrigation & Farm Energy")}</b><p>{t("Pump horsepower and daytime solar operation.")}</p></Link>
            <Link href="/projects"><span>⛽</span><small>{t("Filling Stations")}</small><b>{t("Operational Energy")}</b><p>{t("Forecourt, office, security and critical backup.")}</p></Link>
            <Link href="/projects"><span>◇</span><small>{t("Custom Projects")}</small><b>{t("Off-Grid Energy")}</b><p>{t("Storage autonomy and remote-site energy planning.")}</p></Link>
          </div>
        </section>

        <section className="aboutSection philosophySection">
          <div className="philosophyCopy">
            <div className="demoEyebrow">{t("Our Engineering Philosophy")}</div>
            <h2>{t("Start with the requirement. Then choose the technology.")}</h2>
            <p>{t("A good solar decision begins with the site, loads, operating hours, backup target and energy goal—not with a product model.")}</p>
          </div>

          <div className="philosophyFlow">
            <div><span>{digits("01")}</span><b>{t("UNDERSTAND")}</b><small>{t("Property + energy need")}</small></div><i>→</i>
            <div><span>{digits("02")}</span><b>{t("CALCULATE")}</b><small>{t("Load + backup + PV")}</small></div><i>→</i>
            <div><span>{digits("03")}</span><b>{t("ENGINEER")}</b><small>{t("Architecture + protection")}</small></div><i>→</i>
            <div><span>{digits("04")}</span><b>{t("SELECT")}</b><small>{t("Suitable equipment")}</small></div><i>→</i>
            <div><span>{digits("05")}</span><b>{t("INSTALL")}</b><small>{t("Site execution")}</small></div><i>→</i>
            <div><span>{digits("06")}</span><b>{t("SUPPORT")}</b><small>{t("After-sales path")}</small></div>
          </div>
        </section>

        <section className="aboutSection ecosystemSection">
          <div className="aboutSectionHead centered">
            <div>
              <div className="demoEyebrow">{t("Desh Solar Ecosystem")}</div>
              <h2>{t("One connected customer experience.")}</h2>
              <p>{t("The redesigned website reflects how products, engineering, projects and support connect around the customer.")}</p>
            </div>
          </div>

          <div className="ecosystem">
            <div className="ecoCore">
              <AboutLocalizedLogo isBangla={isBangla} small />
              <b>{t("DESH SOLAR")}</b>
              <small>{t("Complete solar-energy journey")}</small>
            </div>
            <Link className="ecoNode n1" href="/products"><span>▤</span><b>{t("Products")}</b><small>{t("Equipment")}</small></Link>
            <Link className="ecoNode n2" href="/projects"><span>⌂</span><b>{t("Projects")}</b><small>{t("Applications")}</small></Link>
            <Link className="ecoNode n3" href="/engineering-lab"><span>↯</span><b>{t("Engineering")}</b><small>{t("Tools + tech")}</small></Link>
            <Link className="ecoNode n4" href="/build-your-system"><span>◇</span><b>{t("Planning")}</b><small>{t("System builder")}</small></Link>
            <Link className="ecoNode n5" href="/customer-support"><span>?</span><b>{t("Support")}</b><small>{t("After-sales")}</small></Link>
            <Link className="ecoNode n6" href="/contact"><span>☎</span><b>{t("Consultation")}</b><small>{t("Customer contact")}</small></Link>
            <div className="ecoRing r1" />
            <div className="ecoRing r2" />
          </div>
        </section>

        <section className="aboutSection whySection">
          <div className="aboutSectionHead">
            <div>
              <div className="demoEyebrow">{t("Why Desh Solar")}</div>
              <h2>{t("Trust should come from capability—not invented counters.")}</h2>
              <p>{t("The page deliberately avoids unverified claims such as installed megawatts, project counts or customer totals.")}</p>
            </div>
          </div>

          <div className="whyGrid">
            <article><span>{digits("01")}</span><b>{t("Complete solution approach")}</b><p>{t("Products, planning, installation, commissioning and support are presented as one connected journey.")}</p></article>
            <article><span>{digits("02")}</span><b>{t("Engineering-led selection")}</b><p>{t("Load, backup, phase, PV potential and compatibility are considered before final equipment decisions.")}</p></article>
            <article><span>{digits("03")}</span><b>{t("Product authenticity focus")}</b><p>{t("The published company FAQ positions products as genuine/authentic and backed by applicable manufacturer documentation.")}</p></article>
            <article><span>{digits("04")}</span><b>{t("Nationwide customer reach")}</b><p>{t("The published delivery information states service across Bangladesh.")}</p></article>
            <article><span>{digits("05")}</span><b>{t("Technical guidance")}</b><p>{t("The Engineering Lab and Build Your System tools support better early-stage decisions.")}</p></article>
            <article><span>{digits("06")}</span><b>{t("After-sales pathway")}</b><p>{t("Customer Support provides dedicated product, system, installation and warranty-assistance routes.")}</p></article>
          </div>
        </section>

        <section className="aboutSection customerJourney">
          <div className="aboutSectionHead">
            <div>
              <div className="demoEyebrow">{t("How Customers Move Through Desh Solar")}</div>
              <h2>{t("From discovery to ongoing support.")}</h2>
            </div>
          </div>

          <div className="journeyTrack">
            <Link href="/products"><span>{digits("01")}</span><b>{t("DISCOVER")}</b><small>{t("Products + projects")}</small></Link><i>→</i>
            <Link href="/build-your-system"><span>{digits("02")}</span><b>{t("PLAN")}</b><small>{t("Loads + backup + roof")}</small></Link><i>→</i>
            <Link href="/engineering-lab"><span>{digits("03")}</span><b>{t("VERIFY")}</b><small>{t("Engineering checks")}</small></Link><i>→</i>
            <Link href="/products"><span>{digits("04")}</span><b>{t("SELECT")}</b><small>{t("Equipment path")}</small></Link><i>→</i>
            <Link href="/projects"><span>{digits("05")}</span><b>{t("INSTALL")}</b><small>{t("Project execution")}</small></Link><i>→</i>
            <Link href="/customer-support"><span>{digits("06")}</span><b>{t("SUPPORT")}</b><small>{t("After-sales")}</small></Link>
          </div>
        </section>

        <section className="aboutSection trustContactSection">
          <div className="trustCopy">
            <div className="demoEyebrow">{t("Customer Access")}</div>
            <h2>{t("Real support details, clearly visible.")}</h2>
            <p>{t("Instead of decorative statistics, this section surfaces useful customer-facing information already used across the website.")}</p>
          </div>

          <div className="trustFacts">
            <div><small>{t("Customer Service")}</small><b>{isBangla ? "সকাল ১০:০০ – রাত ১১:০০" : "10:00 AM – 11:00 PM"}</b><span>{t("7 days a week")}</span></div>
            <div>
              <small>{t("Phone")}</small>
              <b><a href="tel:0255168220">{digits("0255-168220")}</a></b>
              <span>{t("Mobile:")}<a href="tel:01754477488">{digits("01754-477488")}</a></span>
            </div>
            <div>
              <small>{t("Head Office")}</small>
              <b>{isBangla ? "২৮, কাজী নজরুল ইসলাম অ্যাভিনিউ" : "28, Kazi Nazrul Islam Avenue"}</b>
              <span>{isBangla ? "নাভানা জোহুরা স্কয়ার, আবাসিক গেট, নিচতলা, বাংলা মোটর, ঢাকা-১২০৫" : "Navana Zohura Square, Abasik Gate, Ground Floor, Bangla Motor, Dhaka-1205"}</span>
            </div>
            <div><small>{t("Delivery")}</small><b>{t("Across Bangladesh")}</b><span>{t("Nationwide delivery information is published by Desh Solar")}</span></div>
          </div>

          <div className="trustActions">
            <Link className="demoBtn" href="/customer-support">{t("Open Customer Support →")}</Link>
            <Link className="demoBtn secondary" href="/contact">{t("Contact Desh Solar →")}</Link>
          </div>
        </section>

        <section className="aboutSection engineeringTeaser">
          <div className="engineeringTeaserCopy">
            <div className="demoEyebrow">{t("Engineering Lab")}</div>
            <h2>{t("Understand the technology behind the system.")}</h2>
            <p>{t("Use generation, battery, inverter, roof, load and compatibility tools before moving into full system planning.")}</p>
            <Link className="demoBtn" href="/engineering-lab">{t("Open Engineering Lab →")}</Link>
          </div>
          <div className="engineeringMiniTools">
            <Link href="/engineering-lab#generation"><span>☀</span><b>{t("Generation")}</b><small>{t("PV energy estimate")}</small></Link>
            <Link href="/engineering-lab#battery"><span>▣</span><b>{t("Battery")}</b><small>{t("Runtime planning")}</small></Link>
            <Link href="/engineering-lab#inverter"><span>↯</span><b>{t("Inverter")}</b><small>{t("Load + surge sizing")}</small></Link>
            <Link href="/engineering-lab#energy-simulator"><span>◇</span><b>{t("Energy Flow")}</b><small>{t("Day / night simulator")}</small></Link>
          </div>
        </section>

        <div className="ctaBand aboutFinalCta">
          <div>
            <h3>{t("From a solar product to a complete energy system.")}</h3>
            <p>{t("Explore the catalogue, build a preliminary system or talk directly with Desh Solar.")}</p>
          </div>
          <div className="demoActions">
            <Link className="demoBtn" href="/products">{t("Explore Products →")}</Link>
            <Link className="demoBtn secondary" href="/build-your-system">{t("Build Your System →")}</Link>
            <Link className="demoBtn secondary" href="/contact">{t("Contact Us →")}</Link>
          </div>
        </div>
      </main>

      <section className="futureBand demoReveal">
        <div className="countryMark" aria-label={isBangla ? "বাংলাদেশ" : "Bangladesh"}>{isBangla ? "বিডি" : "BD"}</div>
        <small>{t("Desh Solar • Bangladesh")}</small>
        <h2>{t("POWERING BANGLADESH FORWARD.")}</h2>
      </section>
    </div>
  );
}
