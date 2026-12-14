import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import LocalizedProductText from "@/components/i18n/LocalizedProductText";
import ProductDetailsActions from "@/components/products/ProductDetailsActions";
import ProductImageGallery from "@/components/products/ProductImageGallery";
import ProductTechnicalDetails from "@/components/products/ProductTechnicalDetails";
import ProductPlanningPanel from "@/components/products/ProductPlanningPanel";
import ProductSystemBuildActions from "@/components/products/ProductSystemBuildActions";
import SystemPackageBreakdown from "@/components/products/SystemPackageBreakdown";
import { products, type Product } from "@/data/products";

import "@/styles/product-details.css";

type ProductDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const categoryDescriptions: Record<Product["category"], string> = {
  panel:
    "A solar-generation component that converts sunlight into electrical energy for the rest of the system.",
  inverter:
    "A power-conversion component that manages how energy moves between the solar array, electrical loads and the wider system.",
  battery:
    "An energy-storage component used to keep electrical energy available for backup or later use.",
  ips:
    "A backup-power / UPS product that manages stored energy and delivers usable AC power to connected loads.",
  component:
    "A solar/electrical balance-of-system component used for control, protection, cabling, connection, lighting or mounting.",
  portable:
    "A compact portable-power solution designed to keep useful electrical energy available away from a fixed installation.",
  system:
    "A packaged solar solution that combines multiple system components around a defined power or application requirement.",
};

const categoryRoleDescriptions: Record<Product["category"], string> = {
  panel:
    "This product sits at the generation stage. Its job is to produce solar electricity before conversion, storage or direct use.",
  inverter:
    "This product sits at the conversion and control stage. The exact energy path depends on whether the listed model is on-grid, off-grid or hybrid.",
  battery:
    "This product sits at the storage stage. It stores electrical energy so the system can use it when generation or grid supply is not available.",
  ips:
    "This product sits between stored/grid energy and the loads, providing backup-power conversion, transfer and control depending on the exact model.",
  component:
    "This component supports the solar/electrical path through protection, control, connection, cabling, mounting or another balance-of-system function.",
  portable:
    "This product combines stored energy and usable output in a portable format, so storage and load delivery happen inside one compact product.",
  system:
    "This is a complete-system package rather than one isolated component, so it spans multiple stages of the energy path.",
};

const roleNodes = [
  { key: "panel", label: "Generation" },
  { key: "inverter", label: "Conversion" },
  { key: "battery", label: "Storage" },
  { key: "load", label: "Loads" },
] as const;

function isRoleActive(
  category: Product["category"],
  role: (typeof roleNodes)[number]["key"]
) {
  if (category === "system") {
    return true;
  }

  if (category === "portable") {
    return role === "battery" || role === "load";
  }

  if (category === "ips") {
    return role === "inverter" || role === "load";
  }

  if (category === "component") {
    return role === "inverter";
  }

  return category === role;
}

function getOperationType(product: Product) {
  const name = product.name.toLowerCase();

  if (product.category === "inverter") {
    if (name.includes("on-grid")) return "On-Grid";
    if (name.includes("off-grid") && name.includes("hybrid")) {
      return "Off-Grid Hybrid";
    }
    if (name.includes("hybrid")) return "Hybrid";
    return "Solar Inverter";
  }

  if (product.category === "battery") {
    if (name.includes("lifepo4") || name.includes("lithium")) {
      return "Lithium Energy Storage";
    }
    return "Energy Storage";
  }

  if (product.category === "portable") {
    return "Portable Power";
  }

  if (product.category === "ips") {
    return name.includes("ups") ? "UPS / Backup Power" : "IPS / Backup Power";
  }

  if (product.category === "component") {
    return product.subcategory || "Solar / Electrical Component";
  }

  if (product.category === "panel") {
    return "Solar Generation";
  }

  if (name.includes("pump")) {
    return "Solar Pump System";
  }

  if (name.includes("off-grid")) {
    return "Off-Grid Solar System";
  }

  if (name.includes("hybrid")) {
    return "Hybrid Solar System";
  }

  return "Complete Solar System";
}

function getPlanningNote(product: Product) {
  switch (product.category) {
    case "panel":
      return "Panel quantity should be selected from the target system size, available installation area, inverter limits and site conditions.";
    case "inverter":
      return "Inverter selection should be checked against connected load, surge requirement, system voltage, solar input and the intended grid / backup architecture.";
    case "battery":
      return "Battery selection should be checked against required backup energy, compatible system voltage, charge / discharge limits and the intended inverter.";
    case "ips":
      return "IPS / UPS selection should be checked against connected load, surge demand, battery/system voltage, required backup time and charging requirements.";
    case "component":
      return "Component selection should be checked against system voltage/current, AC or DC use, breaking/protection rating, conductor size and the exact installation architecture.";
    case "portable":
      return "Portable-power selection should be checked against the devices you need to run, their combined wattage and the required runtime.";
    case "system":
      return "Complete-system suitability should be checked against actual connected load, energy use, backup target, installation conditions and final component configuration.";
  }
}

function getTechnicalReview(product: Product) {
  switch (product.category) {
    case "panel":
      return "Confirm the exact model datasheet, electrical ratings, physical dimensions, mounting method and compatibility with the selected inverter before installation.";
    case "inverter":
      return "Confirm the exact model datasheet, AC phase, PV input range, battery compatibility where applicable and protection requirements before installation.";
    case "battery":
      return "Confirm nominal voltage, usable energy, BMS compatibility, current limits, communication requirements and the applicable warranty before final selection.";
    case "ips":
      return "Confirm rated VA/W output, waveform, battery voltage, charger limits, transfer behaviour, supported battery type and warranty for the exact IPS / UPS model.";
    case "component":
      return "Confirm the exact model, AC/DC rating, voltage, current, poles, protection class, cable/connector compatibility and applicable standard before installation.";
    case "portable":
      return "Confirm usable capacity, continuous output, surge capability, available ports, charging methods and runtime for your intended devices.";
    case "system":
      return "Confirm the final bill of materials, component models, installation scope, protection devices, cable sizing and commissioning requirements with Desh Solar.";
  }
}

type CapacityMetric = {
  family: string;
  value: number;
};

function firstNumber(
  text: string,
  pattern: RegExp
) {
  const match = text.match(pattern);

  if (!match) {
    return null;
  }

  const value = Number(match[1]);

  return Number.isFinite(value)
    ? value
    : null;
}

function isPortablePanelProduct(
  product: Product
) {
  return (
    product.category === "panel" &&
    (
      product.apps.includes("portable") ||
      product.name
        .toLowerCase()
        .includes("portable")
    )
  );
}

function getCapacityMetric(
  product: Product
): CapacityMetric | null {
  const power = product.power;
  const name = product.name.toLowerCase();

  if (product.category === "panel") {
    const watts = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*w\b/i
    );

    if (watts === null) {
      return null;
    }

    return {
      family: isPortablePanelProduct(product)
        ? "panel-portable"
        : "panel-fixed",
      value: watts,
    };
  }

  if (product.category === "inverter") {
    const kilowatts = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*kw\b/i
    );

    if (kilowatts === null) {
      return null;
    }

    return {
      family: "inverter",
      value: kilowatts,
    };
  }

  if (product.category === "ips") {
    const va = firstNumber(
      power + " " + product.name,
      /(\d+(?:\.\d+)?)\s*k?va\b/i
    );

    if (va !== null) {
      return { family: "ips-va", value: va };
    }

    const watts = firstNumber(
      power + " " + product.name,
      /(\d+(?:\.\d+)?)\s*w\b/i
    );

    return watts === null ? null : { family: "ips-w", value: watts };
  }

  if (product.category === "portable") {
    const watts = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*w\b/i
    );

    if (watts === null) {
      return null;
    }

    return {
      family: "portable-power",
      value: watts,
    };
  }

  if (product.category === "battery") {
    const ampHours = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*ah\b/i
    );

    if (ampHours !== null) {
      return {
        family: "battery-ah",
        value: ampHours,
      };
    }

    const kilowattHours = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*kwh\b/i
    );

    if (kilowattHours !== null) {
      return {
        family: "battery-kwh",
        value: kilowattHours,
      };
    }

    return null;
  }

  if (product.category === "system") {
    const horsepower = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*hp\b/i
    );

    if (
      horsepower !== null ||
      name.includes("pump")
    ) {
      return horsepower === null
        ? null
        : {
            family: "system-pump",
            value: horsepower,
          };
    }

    const kilowatts = firstNumber(
      power,
      /(\d+(?:\.\d+)?)\s*kw\b/i
    );

    if (kilowatts === null) {
      return null;
    }

    return {
      family: "system-solar",
      value: kilowatts,
    };
  }

  return null;
}

function getSimilarCapacityProducts(
  product: Product
) {
  const sourceMetric =
    getCapacityMetric(product);

  if (!sourceMetric) {
    return [];
  }

  return products
    .filter((candidate) => {
      if (
        candidate.id === product.id ||
        candidate.category !==
          product.category
      ) {
        return false;
      }

      const metric =
        getCapacityMetric(candidate);

      return (
        metric !== null &&
        metric.family ===
          sourceMetric.family
      );
    })
    .sort((a, b) => {
      const metricA =
        getCapacityMetric(a);
      const metricB =
        getCapacityMetric(b);

      if (!metricA || !metricB) {
        return 0;
      }

      const differenceA =
        Math.abs(
          metricA.value -
            sourceMetric.value
        );

      const differenceB =
        Math.abs(
          metricB.value -
            sourceMetric.value
        );

      if (
        differenceA !== differenceB
      ) {
        return (
          differenceA -
          differenceB
        );
      }

      const brandMatchA =
        a.brand === product.brand
          ? 0
          : 1;
      const brandMatchB =
        b.brand === product.brand
          ? 0
          : 1;

      if (
        brandMatchA !== brandMatchB
      ) {
        return (
          brandMatchA -
          brandMatchB
        );
      }

      return (
        a.featuredOrder -
        b.featuredOrder
      );
    })
    .slice(0, 4);
}

export function generateStaticParams() {
  return products.map((product) => ({
    id: product.id,
  }));
}

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((item) => item.id === id);

  if (!product) {
    return {
      title: "Product Not Found | Desh Solar",
    };
  }

  return {
    title: `${product.name} | Desh Solar`,
    description: `${product.brandLabel} ${product.categoryLabel}. ${product.power}. Explore product information, system role and planning guidance from Desh Solar.`,
  };
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  const product = products.find((item) => item.id === id);

  if (!product) {
    notFound();
  }

  const relatedProducts = getSimilarCapacityProducts(product);
  const operationType = getOperationType(product);
  const whatsappText = encodeURIComponent(
    `Assalamu Alaikum. I want to know more about ${product.name} (${product.id}).`
  );


  return (
    <main className="pdPage">
      <section className="pdHero">
        <div className="pdShell">
          <nav className="pdBreadcrumb" aria-label="Breadcrumb">
            <Link href="/"><LocalizedProductText value="Homepage" /></Link>
            <span>→</span>
            <Link href="/products"><LocalizedProductText value="Products" /></Link>
            <span>→</span>
            <b><LocalizedProductText value={product.name} productTitle /></b>
          </nav>

          <div className="pdHeroGrid">
            <div className="pdMediaPanel">
              <ProductImageGallery product={product} />
            </div>

            <div className="pdHeroContent">
              <div className="pdEyebrow">
                <LocalizedProductText value={product.brandLabel} /> · <LocalizedProductText value={product.categoryLabel} />
              </div>

              <h1><LocalizedProductText value={product.name} productTitle /></h1>
              {product.image.startsWith('/assets/products/desh-solar-brand-concept-') && (
                <p style={{color: '#986600', fontSize: '0.85rem', margin: '0.5rem 0'}}>
                  <LocalizedProductText value="AI-generated illustration for reference only. This is not a manufacturer photograph or an exact-model depiction." />
                </p>
              )}

              <p className="pdWhy"><LocalizedProductText value={categoryDescriptions[product.category]} /></p>

              <div className="pdBestFor">
                <small><LocalizedProductText value="BEST FOR" /></small>

                <div>
                  {product.bestFor.map((item) => (
                    <span key={item}><LocalizedProductText value={item} /></span>
                  ))}
                </div>
              </div>

              <div className="pdPriceBlock">
                <div>
                  <small><LocalizedProductText value={product.priceText.startsWith("Tk ") ? "CURRENT PRICE" : "CURRENT CATALOGUE PRICE"} /></small>

                  <div className="pdPriceLine">
                    <strong><LocalizedProductText value={product.priceText} price /></strong>

                    {product.oldPriceText && (
                      <del><LocalizedProductText value={product.oldPriceText} price /></del>
                    )}
                  </div>
                </div>

                <div className="pdAvailability">
                  <small><LocalizedProductText value="AVAILABILITY" /></small>
                  <b><LocalizedProductText value={product.priceText.startsWith("Tk ") ? "Confirm availability" : "In Stock"} /></b>
                </div>
              </div>

              <div className="pdContactRow">
                <a
                  className="pdSecondaryAction"
                  href={`https://wa.me/8801754477488?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <LocalizedProductText value="WhatsApp About Product" />
                </a>

                <a
                  className="pdSecondaryAction"
                  href="tel:01754477488"
                >
                  <LocalizedProductText value="Call 01754-477488" />
                </a>
              </div>

              <ProductDetailsActions product={product} />

              <p className="pdSnapshotNote">
                <LocalizedProductText value="Price, stock, warranty and specifications can change. Confirm final commercial and technical details before purchase or installation." />
              </p>
            </div>
          </div>
        </div>
      </section>

      <ProductTechnicalDetails
        product={product}
        operationType={operationType}
      />

      <SystemPackageBreakdown product={product} />

      <span
        id="decision-support"
        className="pdDecisionSupportAnchor"
        aria-hidden="true"
      />

      <ProductPlanningPanel
        product={product}
        variant="details"
      />

      <section className="pdSection pdAlt">
        <div className="pdShell">
          <div className="pdSectionHead">
            <div>
              <div className="pdEyebrow"><LocalizedProductText value="SYSTEM ROLE" /></div>
              <h2><LocalizedProductText value="Where does this product belong?" /></h2>
            </div>

            <p>
              <LocalizedProductText value="Solar equipment should be evaluated as part of the whole energy path rather than as an isolated product." />
            </p>
          </div>

          <div className="pdRoleLayout">
            <div
              className="pdRoleFlow"
              aria-label="Solar energy system flow"
            >
              {roleNodes.map((node, index) => (
                <div className="pdRoleFlowItem" key={node.key}>
                  <div
                    className={`pdRoleNode${
                      isRoleActive(product.category, node.key)
                        ? " active"
                        : ""
                    }`}
                  >
                    <span><LocalizedProductText value={`0${index + 1}`} /></span>
                    <b><LocalizedProductText value={node.label} /></b>
                  </div>

                  {index < roleNodes.length - 1 && (
                    <i className="pdRoleArrow" aria-hidden="true">
                      →
                    </i>
                  )}
                </div>
              ))}
            </div>

            <article className="pdRoleInfo">
              <small><LocalizedProductText value="PRODUCT ROLE" /></small>
              <h3><LocalizedProductText value={product.role} /></h3>
              <p><LocalizedProductText value={categoryRoleDescriptions[product.category]} /></p>

              <div className="pdRoleTags">
                {product.apps.map((app) => (
                  <span key={app}><LocalizedProductText value={app} /></span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="pdSection">
        <div className="pdShell">
          <div className="pdSectionHead">
            <div>
              <div className="pdEyebrow"><LocalizedProductText value="PLANNING GUIDANCE" /></div>
              <h2><LocalizedProductText value="Check it against your requirement." /></h2>
            </div>

            <p>
              <LocalizedProductText value="Product selection should start from the actual load, installation conditions and required energy outcome." />
            </p>
          </div>

          <div className="pdGuidanceGrid">
            <article>
              <small><LocalizedProductText value="WHY CONSIDER IT?" /></small>
              <h3>{product.bestFor.map((item, i) => <span key={i}><LocalizedProductText value={item} />{i < product.bestFor.length - 1 ? " · " : ""}</span>)}</h3>
              <p>
                <LocalizedProductText value="The catalogue positions this product for the use cases above. Match those use cases with your actual project requirement before final selection." />
              </p>
            </article>

            <article>
              <small><LocalizedProductText value="PLANNING CHECK" /></small>
              <h3><LocalizedProductText value="Size the system, not just the product." /></h3>
              <p><LocalizedProductText value={getPlanningNote(product)} /></p>
            </article>

            <article>
              <small><LocalizedProductText value="TECHNICAL REVIEW" /></small>
              <h3><LocalizedProductText value="Confirm the exact model before installation." /></h3>
              <p><LocalizedProductText value={getTechnicalReview(product)} /></p>
            </article>
          </div>
        </div>
      </section>

      <section className="pdBuilderBand">
        <div className="pdShell pdBuilderBandInner">
          <div>
            <small><LocalizedProductText value="DESIGN AROUND YOUR LOAD" /></small>
            <h2><LocalizedProductText value="Use this product as a starting point." /></h2>
            <p>
              <LocalizedProductText value="Continue into Build Your System with this product already identified, then size the rest of the solution around your real appliances, load and backup target." />
            </p>
          </div>

          <ProductSystemBuildActions
            product={product}
          />
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="pdSection pdRelatedSection">
          <div className="pdShell">
            <div className="pdSectionHead">
              <div>
                <div className="pdEyebrow"><LocalizedProductText value="SIMILAR CAPACITY" /></div>
                <h2><LocalizedProductText value="Similar capacity products." /></h2>
              </div>

              <Link className="pdViewAll" href="/products">
                <LocalizedProductText value="Browse all products →" />
              </Link>
            </div>

            <div className="pdRelatedGrid">
              {relatedProducts.map((related) => (
                <article className="pdRelatedCard" key={related.id}>
                  <Link
                    className="pdRelatedImage"
                    href={`/products/${related.id}`}
                  >
                    <Image
                      src={related.image}
                      alt={related.name}
                      width={620}
                      height={460}
                      sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 23vw"
                    />
                    <span><LocalizedProductText value={related.categoryLabel} /></span>
                  </Link>

                  <div className="pdRelatedBody">
                    <small><LocalizedProductText value={related.brandLabel} /></small>{/* DESHSOLAR_RELATED_ROLE_LABELS_V4 */}

                    <h3>
                      <Link href={`/products/${related.id}`}>
                        <LocalizedProductText value={related.name} productTitle />
                      </Link>
                    </h3>

                    <div className="pdRelatedMeta">
                      <b><LocalizedProductText value={related.priceText} price /></b>
                      <span><LocalizedProductText value={related.power} rating /></span>
                    </div>

                    <Link
                      className="pdRelatedLink"
                      href={`/products/${related.id}`}
                    >
                      <LocalizedProductText value="View Product Details →" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pdFinalCta">
        <div>
          <small><LocalizedProductText value="NEED HELP BEFORE YOU BUY?" /></small>
          <h2><LocalizedProductText value="Confirm fit, stock and final configuration." /></h2>
          <p>
            <LocalizedProductText value="Desh Solar can review the product against your load, backup requirement and installation conditions before you finalize the system." />
          </p>
        </div>

        <div>
          <a href="tel:01754477488"><LocalizedProductText value="Call Desh Solar →" /></a>
          <a
            href={`https://wa.me/8801754477488?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
          >
            <LocalizedProductText value="WhatsApp →" />
          </a>
        </div>
      </section>
    </main>
  );
}