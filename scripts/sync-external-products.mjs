#!/usr/bin/env node

/**
 * Desh Solar external catalogue importer
 *
 * Sources:
 *   - https://ipsbazarbd.com/
 *   - https://solar.com.bd/
 *
 * Customer-facing rules:
 *   1. Never show source-store names in product titles.
 *   2. Use the lowest valid price found across matched source listings.
 *   3. Never use competitor/source-site images on the production storefront.
 *   4. Production images come only from public/assets/products/.
 *   5. If no approved local image exists, use a clean Desh Solar placeholder.
 *   6. Normalize noisy/invalid source brand labels before generating products.
 *
 * Source-site images are optional INTERNAL REFERENCE ONLY. If
 * DOWNLOAD_SOURCE_IMAGES=0, they are not downloaded and the reference folder
 * is not recreated when it has been deleted.
 */

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { load } from "cheerio";

const ROOT = process.cwd();

const OUTPUT_TS = path.join(
  ROOT,
  "src",
  "data",
  "external-products.generated.ts"
);

const BASE_PRODUCTS = path.join(
  ROOT,
  "src",
  "data",
  "products.base.ts"
);

const REPORT_DIR = path.join(ROOT, "migration-output");

/**
 * Approved/licensed/Desh Solar production images only.
 */
const APPROVED_IMAGE_DIR = path.join(
  ROOT,
  "public",
  "assets",
  "products"
);

/**
 * Optional source-site reference images. Never customer-facing.
 */
const REFERENCE_IMAGE_DIR = path.join(
  ROOT,
  "public",
  "assets",
  "products-imported-reference"
);

const APPROVED_PLACEHOLDER_PUBLIC_PATH =
  "/assets/products/product-placeholder.svg";

const MAX_GALLERY_IMAGES = Number(
  process.env.MAX_GALLERY_IMAGES || 4
);

const DOWNLOAD_REFERENCE_IMAGES =
  process.env.DOWNLOAD_SOURCE_IMAGES !== "0";

const REQUEST_DELAY_MS = Number(
  process.env.IMPORT_DELAY_MS || 180
);

const MAX_PRODUCTS = Number(
  process.env.MAX_PRODUCTS || 0
);

const SOURCES = [
  {
    key: "ipsbazarbd.com",
    origin: "https://ipsbazarbd.com",
    shop: "https://ipsbazarbd.com/shop/",
    page: (n) =>
      n === 1
        ? "https://ipsbazarbd.com/shop/"
        : `https://ipsbazarbd.com/shop/page/${n}/`,
  },
  {
    key: "solar.com.bd",
    origin: "https://solar.com.bd",
    shop: "https://solar.com.bd/",
    page: (n) =>
      n === 1
        ? "https://solar.com.bd/"
        : `https://solar.com.bd/page/${n}/`,
  },
];

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
  "AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/155.0 Safari/537.36 DeshSolarCatalogAudit/1.0";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options = {}, attempts = 3) {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        ...options,
        headers: {
          "user-agent": USER_AGENT,
          "accept-language": "en-US,en;q=0.9,bn;q=0.7",
          accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
          ...(options.headers || {}),
        },
      });

      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
      }

      return response;
    } catch (error) {
      lastError = error;
      await sleep(450 * (attempt + 1));
    }
  }

  throw new Error(
    `Failed ${url}: ${lastError?.message || String(lastError)}`
  );
}

async function fetchText(url) {
  const response = await fetchWithRetry(url);
  return response.text();
}

function decodeHtml(text = "") {
  const $ = load(`<div>${text}</div>`);
  return $("div").text().replace(/\s+/g, " ").trim();
}

/**
 * Remove source-store branding and source-site SEO suffixes.
 * Standalone "IPS" stays because IPS is also a valid product type.
 *
 * Examples:
 *   "Luminous Eco Watt Neo 1050 Ã‚Â» Best Price Only At"
 *     -> "Luminous Eco Watt Neo 1050"
 *   "Home UPS Eco Volt+ 1550 Ã‚Â» Best Price in BD"
 *     -> "Home UPS Eco Volt+ 1550"
 *   "Luminous 10 Amp Solar Charge Controller in Bangladesh."
 *     -> "Luminous 10 Amp Solar Charge Controller"
 */
function cleanSourceBranding(value = "") {
  const original = decodeHtml(String(value));

  if (!original) {
    return original;
  }

  const cleaned = original
    // Source-store branding.
    .replace(/\bips\s*bazar\s*bd\b/gi, " ")
    .replace(/\bips\s*bazar\b/gi, " ")
    .replace(/\bipsbazarbd(?:\.com)?\b/gi, " ")
    .replace(/\bsolar\s*\.\s*com\s*\.\s*bd\b/gi, " ")
    .replace(/\bsolar\s+com\s+bd\b/gi, " ")
    .replace(/\bsolarbd\b/gi, " ")
    .replace(/\s*[-Ã¢â‚¬â€œÃ¢â‚¬â€|:]\s*solar\s*bd\s*$/gi, "")

    // Source-site SEO price suffixes.
    .replace(
      /\s*[Ã‚Â»Ã¢â‚¬Âº|:\-Ã¢â‚¬â€œÃ¢â‚¬â€]+\s*(?:best\s+price(?:\s+only)?(?:\s+(?:at|in\s+(?:bangladesh|bd)))?|price\s+in\s+(?:bangladesh|bd)|only\s+at|best)\s*[.!]*$/gi,
      ""
    )
    .replace(
      /\s+\b(?:best\s+price(?:\s+only)?(?:\s+(?:at|in\s+(?:bangladesh|bd)))?|price\s+in\s+(?:bangladesh|bd)|only\s+at)\b\s*[.!]*$/gi,
      ""
    )
    .replace(/\s+\bbest\s+price\s+at\b\s*[.!]*$/gi, "")
    .replace(/\s+\bbest\s+price\s+only\s+at\b\s*[.!]*$/gi, "")
    .replace(/\s+\bbest\s+price\s+in\s+bangladesh\b\s*[.!]*$/gi, "")
    .replace(/\s+\bbest\s+price\s+in\s+bd\b\s*[.!]*$/gi, "")

    // Standalone location suffixes used for SEO.
    .replace(/\s+\bin\s+bangladesh\b\s*[.!]*$/gi, "")
    .replace(/\s+\bin\s+bd\b\s*[.!]*$/gi, "")

    // Empty punctuation / separators left after cleanup.
    .replace(/\s*[Ã‚Â»Ã¢â‚¬Âº]+\s*$/g, "")
    .replace(/\(\s*\)|\[\s*\]/g, " ")
    .replace(/\s*[-Ã¢â‚¬â€œÃ¢â‚¬â€|:]+\s*$/g, "")
    .replace(/^\s*[-Ã¢â‚¬â€œÃ¢â‚¬â€|:]+\s*/g, "")
    .replace(/\s+([,;])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();

  return cleaned || original;
}

function normalizeUrl(value, base) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value, base);
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

function normalizeText(value = "") {
  return decodeHtml(String(value))
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\b(lifepo4|lithium-ion|lithium ion)\b/g, "lithium")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slugify(value = "") {
  return (
    normalizeText(value)
      .replace(/\s+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 96) || "product"
  );
}

function shortHash(value) {
  return crypto
    .createHash("sha1")
    .update(value)
    .digest("hex")
    .slice(0, 8);
}

function safeArray(value) {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}

function walkJson(value, visitor) {
  if (!value || typeof value !== "object") {
    return;
  }

  visitor(value);

  if (Array.isArray(value)) {
    value.forEach((item) => walkJson(item, visitor));
    return;
  }

  Object.values(value).forEach((item) => walkJson(item, visitor));
}

function findJsonLdProduct($) {
  const candidates = [];

  $('script[type="application/ld+json"]').each((_, element) => {
    const raw = $(element).text().trim();

    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw);

      walkJson(parsed, (node) => {
        const type = safeArray(node?.["@type"]).map(String);

        if (
          type.some((item) => item.toLowerCase() === "product")
        ) {
          candidates.push(node);
        }
      });
    } catch {
      // DOM extraction remains available.
    }
  });

  return candidates[0] || null;
}

function xmlLocs(xml) {
  const $ = load(xml, { xmlMode: true });

  return $("loc")
    .map((_, element) => $(element).text().trim())
    .get()
    .filter(Boolean);
}

async function discoverFromSitemaps(source) {
  const seeds = [
    `${source.origin}/wp-sitemap.xml`,
    `${source.origin}/sitemap_index.xml`,
    `${source.origin}/product-sitemap.xml`,
    `${source.origin}/product-sitemap1.xml`,
    `${source.origin}/wp-sitemap-posts-product-1.xml`,
  ];

  const seenSitemaps = new Set();
  const productUrls = new Set();

  async function visit(sitemapUrl, depth = 0) {
    if (depth > 2 || seenSitemaps.has(sitemapUrl)) {
      return;
    }

    seenSitemaps.add(sitemapUrl);

    try {
      const xml = await fetchText(sitemapUrl);
      const locs = xmlLocs(xml);

      for (const loc of locs) {
        const normalized = normalizeUrl(loc, source.origin);

        if (!normalized) {
          continue;
        }

        const pathname = new URL(normalized).pathname;

        if (/\/product\/[^/]+\/?$/i.test(pathname)) {
          productUrls.add(normalized);
        } else if (
          /\.xml(?:$|\?)/i.test(normalized) &&
          /product|post|sitemap/i.test(normalized)
        ) {
          await visit(normalized, depth + 1);
        }
      }
    } catch {
      // Not all sitemap variants exist on every site.
    }
  }

  for (const seed of seeds) {
    await visit(seed);

    if (productUrls.size > 20) {
      break;
    }
  }

  return productUrls;
}

function productLinksFromHtml(html, base) {
  const $ = load(html);
  const urls = new Set();

  $('a[href*="/product/"]').each((_, element) => {
    const href = normalizeUrl($(element).attr("href"), base);

    if (!href) {
      return;
    }

    const pathname = new URL(href).pathname;

    if (/\/product\/[^/]+\/?$/i.test(pathname)) {
      urls.add(href);
    }
  });

  return urls;
}

async function discoverFromPagination(source) {
  const all = new Set();
  let emptyPages = 0;

  for (let page = 1; page <= 60; page += 1) {
    const url = source.page(page);

    try {
      const html = await fetchText(url);
      const pageLinks = productLinksFromHtml(html, source.origin);

      if (pageLinks.size === 0) {
        emptyPages += 1;

        if (emptyPages >= 2) {
          break;
        }
      } else {
        emptyPages = 0;
        pageLinks.forEach((item) => all.add(item));
      }

      process.stdout.write(
        `\r${source.key}: discovered ${all.size} product URLs (page ${page})   `
      );

      await sleep(REQUEST_DELAY_MS);
    } catch (error) {
      if (page > 1) {
        break;
      }

      console.warn(
        `\nPagination discovery warning (${source.key}): ${error.message}`
      );
    }
  }

  process.stdout.write("\n");

  return all;
}

async function discoverProducts(source) {
  console.log(`\nDiscovering ${source.key} ...`);

  const sitemap = await discoverFromSitemaps(source);

  if (sitemap.size >= 20) {
    console.log(`${source.key}: ${sitemap.size} URLs from sitemap.`);
    return sitemap;
  }

  console.log(
    `${source.key}: sitemap incomplete (${sitemap.size}); using pagination fallback.`
  );

  const pages = await discoverFromPagination(source);
  pages.forEach((url) => sitemap.add(url));

  return sitemap;
}

/**
 * Canonical brand aliases.
 * Specific patterns should appear before broader ones.
 */
const BRAND_ALIASES = [
  { canonical: "DYE Artisans", patterns: [/\bdye\s+artisans?\b/i] },
  { canonical: "EVE", patterns: [/\beve\b/i] },
  { canonical: "True Power", patterns: [/\btrue\s+power\b/i] },
  { canonical: "Crown Micro", patterns: [/\bcrown\s+micro\b/i] },

  {
    canonical: "Jinko Solar",
    patterns: [
      /\bjinko\s*solar\b/i,
      /\bjinkosolar\b/i,
      /\bjinko\b/i,
    ],
  },

  {
    canonical: "JA Solar",
    patterns: [/\bja\s+solar\b/i],
  },

  {
    canonical: "Su-vastika",
    patterns: [
      /\bsu[\s-]*vastika\b/i,
      /\bsuvastika\b/i,
    ],
  },

  { canonical: "GoodWe", patterns: [/\bgoodwe\b/i] },
  { canonical: "Ecolith", patterns: [/\becolith\b/i] },

  {
    canonical: "LiWATT",
    patterns: [
      /\bliwatt\b/i,
      /\bli[\s-]*watt\b/i,
    ],
  },

  { canonical: "Saif Power", patterns: [/\bsaif\s+power\b/i] },
  { canonical: "Rahimafrooz", patterns: [/\brahimafrooz\b/i] },
  { canonical: "Eastern", patterns: [/\beastern\b/i] },
  { canonical: "Rimso", patterns: [/\brimso\b/i] },
  { canonical: "Deye", patterns: [/\bdeye\b/i] },
  { canonical: "Solis", patterns: [/\bsolis\b/i] },
  { canonical: "SAKO", patterns: [/\bsako\b/i] },
  { canonical: "LVTOPSUN", patterns: [/\blvtopsun\b/i] },
  { canonical: "Growatt", patterns: [/\bgrowatt\b/i] },
  { canonical: "TOMZN", patterns: [/\btomzn\b/i] },
  { canonical: "M-Driver", patterns: [/\bm[\s-]*driver\b/i] },
  { canonical: "SUNSHINE", patterns: [/\bsunshine\b/i] },
  { canonical: "EcoFlow", patterns: [/\becoflow\b/i] },
  { canonical: "REC", patterns: [/\brec\b/i] },
  { canonical: "LONGi", patterns: [/\blongi\b/i] },
  { canonical: "INGCO", patterns: [/\bingco\b/i] },
  { canonical: "Smarten", patterns: [/\bsmarten\b/i] },
  { canonical: "GENIXGREEN", patterns: [/\bgenixgreen\b/i] },
  { canonical: "SavX", patterns: [/\bsavx\b/i] },
  { canonical: "Hithium", patterns: [/\bhithium\b/i] },
  { canonical: "Hinvert", patterns: [/\bhinvert\b/i] },
  { canonical: "TOTAL", patterns: [/\btotal\b/i] },
  { canonical: "DEMUDA", patterns: [/\bdemuda\b/i] },
  { canonical: "DJDC", patterns: [/\bdjdc\b/i] },
  { canonical: "SRNE", patterns: [/\bsrne\b/i] },
  { canonical: "Exide", patterns: [/\bexide\b/i] },
  { canonical: "PowMr", patterns: [/\bpowmr\b/i] },
  { canonical: "AKAIYAI", patterns: [/\bakaiyai\b/i] },
  { canonical: "LUXWATT", patterns: [/\bluxwatt\b/i] },
  { canonical: "AIKO", patterns: [/\baiko\b/i] },
  { canonical: "Bluetti", patterns: [/\bbluetti\b/i] },
  { canonical: "KSTAR", patterns: [/\bkstar\b/i] },
  { canonical: "AE Solar", patterns: [/\bae\s+solar\b/i] },
  { canonical: "SUNON", patterns: [/\bsunon\b/i] },
  { canonical: "Luminous", patterns: [/\bluminous\b/i] },
  { canonical: "Li-Max", patterns: [/\bli[\s-]*max\b/i] },
  { canonical: "Secure", patterns: [/\bsecure\b/i] },

  {
    canonical: "Sukam",
    patterns: [
      /\bsu[\s-]*kam\b/i,
      /\bsukam\b/i,
    ],
  },

  { canonical: "LEADER", patterns: [/\bleader\b/i] },
  { canonical: "Vestwood", patterns: [/\bvestwoods?\b/i] },
  { canonical: "Trina", patterns: [/\btrina\b/i] },
  { canonical: "Lesso", patterns: [/\blesso\b/i] },
  { canonical: "IFADA", patterns: [/\bifada\b/i] },
  { canonical: "UTL", patterns: [/\butl\b/i] },
  { canonical: "Huawei", patterns: [/\bhuawei\b/i] },
  { canonical: "SOSEN", patterns: [/\bsosen\b/i] },
  { canonical: "Microtek", patterns: [/\bmicrotek\b/i] },
  { canonical: "JK", patterns: [/\bjk\s+bms\b/i] },

  // Keep Crown after Crown Micro.
  { canonical: "Crown", patterns: [/\bcrown\b/i] },
];

const INVALID_BRAND_VALUES = new Set(
  [
    "brands",
    "brand",
    "solar",
    "heavy",
    "heavy-duty",
    "heavy duty",
    "mono",
    "lithium",
    "wifi",
    "original",
    "xt60i",
    "dual",
    "single",
    "electric",
    "true",
    "general",
    "dc",
    "ac",
    "safty",
    "safety",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "100",
    "1500w",
    "3000w",
  ].map((value) => value.toLowerCase())
);

function normalizeBrandCandidate(value = "") {
  const cleaned = cleanSourceBranding(
    decodeHtml(String(value))
  )
    .replace(/[Ã‚Â»|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return "";
  }

  const lower = cleaned.toLowerCase();

  if (INVALID_BRAND_VALUES.has(lower)) {
    return "";
  }

  if (
    /^\d+(?:\.\d+)?\s*(?:w|kw|wh|kwh|v|a|ah|va|kva|mm|mm2|mmÃ‚Â²|hp)?$/i.test(
      cleaned
    )
  ) {
    return "";
  }

  return cleaned;
}

function inferCanonicalBrandFromText(value = "") {
  const text = decodeHtml(String(value));

  for (const brand of BRAND_ALIASES) {
    if (
      brand.patterns.some((pattern) =>
        pattern.test(text)
      )
    ) {
      return brand.canonical;
    }
  }

  return "";
}

function canonicalizeBrand(
  candidate,
  title,
  breadcrumb = ""
) {
  const cleanCandidate =
    normalizeBrandCandidate(candidate);

  const inferredFromProduct =
    inferCanonicalBrandFromText(
      `${title} ${breadcrumb}`
    );

  if (inferredFromProduct) {
    return inferredFromProduct;
  }

  if (!cleanCandidate) {
    return "Other";
  }

  const canonicalCandidate =
    inferCanonicalBrandFromText(
      cleanCandidate
    );

  if (canonicalCandidate) {
    return canonicalCandidate;
  }

  return cleanCandidate;
}

function getBrand(
  productLd,
  title,
  $,
  breadcrumb
) {
  const ldBrand =
    productLd?.brand;

  const candidate =
    (
      typeof ldBrand === "string"
        ? ldBrand
        : ldBrand?.name
    ) ||
    productLd?.manufacturer?.name ||
    $('[itemprop="brand"]')
      .first()
      .text()
      .trim() ||
    $(
      ".product-brand, .brand, .wd-product-brands"
    )
      .first()
      .text()
      .trim() ||
    "";

  return canonicalizeBrand(
    candidate,
    title,
    breadcrumb
  );
}

function extractModel(
  productLd,
  title
) {
  const xavierSpaced =
    title.match(
      /\bXAVIER-II[\s-]+(\d+(?:\.\d+)?KW)\b/i
    );

  if (
    xavierSpaced?.[1]
  ) {
    return `XAVIER-II-${xavierSpaced[1].toUpperCase()}`;
  }

  const preferredTitlePatterns = [
    /\bVMGI-\d+(?:\.\d+)?KW(?:-(?:SP|\d+))?\b/i,
    /\bARCEUS-\d+(?:\.\d+)?KW\b/i,
    /\bELEGO-VI-\d+(?:\.\d+)?KW\b/i,
    /\bNOVA-\d+(?:\.\d+)?KW\b/i,
    /\bXAVIER-II-\d+(?:\.\d+)?KW\b/i,
    /\bX-\d+(?:\.\d+)?KW-PF1\b/i,
  ];

  for (
    const pattern of
    preferredTitlePatterns
  ) {
    const match =
      title.match(pattern);

    if (
      match?.[0]
    ) {
      return match[0].toUpperCase();
    }
  }

  const direct =
    productLd?.mpn ||
    productLd?.model ||
    productLd?.sku;

  if (
    direct &&
    String(direct).trim() &&
    !/^\d{1,5}$/.test(
      String(direct).trim()
    )
  ) {
    return decodeHtml(
      String(direct)
    ).trim();
  }

  const tokens =
    title.match(
      /\b(?=[A-Z0-9.-]{4,}\b)(?=[A-Z0-9.-]*[A-Z])(?=[A-Z0-9.-]*\d)[A-Z0-9]+(?:-[A-Z0-9.]+)+\b/gi
    );

  return (
    tokens?.[0] ||
    ""
  );
}

function classify(
  title,
  breadcrumb,
  categoryText
) {
  const text =
    normalizeText(
      `${title} ${breadcrumb} ${categoryText}`
    );

  if (
    /combo package|complete solar|solar system|pump package|full solar combo|ips combo package|solar combo/.test(
      text
    )
  ) {
    return {
      category:
        "system",

      label:
        "Complete System",

      subcategory:
        /pump/.test(text)
          ? "Solar Pump Package"
          : "Solar Package",
    };
  }

  if (
    /portable power station|portable ups power/.test(
      text
    )
  ) {
    return {
      category:
        "portable",

      label:
        "Portable Power",

      subcategory:
        "Portable Power Station",
    };
  }

  if (
    /\bmc4\b|solar connector|pv connector/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Connector",
    };
  }

  if (
    /dc cable|dc wire|solar cable|battery cable|flexible battery cable|pv cable|power cable/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "DC Cable",
    };
  }

  if (
    /ac cable|ac wire/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "AC Cable",
    };
  }

  if (
    /solar roof mounting|solar panel mounting|mounting kit|mounting structure|mounting rail|l foot|l-foot|roof clamp|mid clamp|end clamp|solar clamp/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Mounting Structure",
    };
  }

  if (
    /solar street light|street light|solar light|solar flood light/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Solar Lighting",
    };
  }

  if (
    !/\binverter\b/.test(text) &&
    (
      /charge controller/.test(
        text
      ) ||
      /\bpwm controller\b/.test(
        text
      ) ||
      /\bmppt controller\b/.test(
        text
      ) ||
      /\bsolar controller\b/.test(
        text
      )
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Charge Controller",
    };
  }

  if (
    /\bmccb\b/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        /\bdc\b/.test(
          text
        )
          ? "DC MCCB"
          : "AC MCCB",
    };
  }

  if (
    /\bmcb\b/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        /\bdc\b/.test(
          text
        )
          ? "DC MCB"
          : "AC MCB",
    };
  }

  if (
    /circuit breaker/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        /\bdc\b/.test(
          text
        )
          ? "DC Circuit Breaker"
          : "AC Circuit Breaker",
    };
  }

  if (
    /\bspd\b|surge protection|surge protector/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        /\bdc\b/.test(
          text
        )
          ? "DC SPD"
          : "AC SPD",
    };
  }

  if (
    /fuse holder/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Fuse Holder",
    };
  }

  if (
    /\bfuse\b/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        /\bac\b/.test(
          text
        )
          ? "AC Fuse"
          : "DC Fuse",
    };
  }

  if (
    /va protector|voltage protector|voltage protection|current protector|current protection|over voltage protection|under voltage protection/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "VA / Voltage Protector",
    };
  }

  if (
    /\bats\b|automatic transfer switch|dual power automatic transfer switch/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "ATS",
    };
  }

  if (
    /\bavr\b|voltage stabilizer|automatic voltage regulator/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "AVR / Voltage Stabilizer",
    };
  }

  if (
    /lightning arrester|lightning arrestor|lightning protection/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Lightning Protection",
    };
  }

  if (
    /cable casing|cable tray|electric cable casing|electrical casing/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Cable Management",
    };
  }

  if (
    /solar tool|crimping tool|crimper|spanner|nut screw bit|drill bit|socket for drill/.test(
      text
    )
  ) {
    return {
      category:
        "component",

      label:
        "Components & Protection",

      subcategory:
        "Solar Tools",
    };
  }

  if (
    /home ips|solar ips|home ups|online ups|\bips\b|\bups\b/.test(
      text
    ) &&
    !/portable/.test(
      text
    )
  ) {
    return {
      category:
        "ips",

      label:
        "IPS / UPS",

      subcategory:
        /solar ips/.test(
          text
        )
          ? "Solar IPS"
          : /online ups/.test(
              text
            )
            ? "Online UPS"
            : /\bups\b/.test(
                text
              )
              ? "UPS"
              : "Home IPS",
    };
  }

  if (
    /solar panel|photovoltaic|\bpv panel\b|bifacial.*panel/.test(
      text
    )
  ) {
    return {
      category:
        "panel",

      label:
        "Solar Panel",

      subcategory:
        /bifacial/.test(
          text
        )
          ? "Bifacial Solar Panel"
          : /portable/.test(
              text
            )
            ? "Portable Solar Panel"
            : "Solar Panel",
    };
  }

  if (
    /battery|lifepo4|lead acid|tubular/.test(
      text
    )
  ) {
    const subcategory =
      /tubular/.test(
        text
      )
        ? "Tubular Battery"
        : /lead acid/.test(
            text
          )
          ? "Lead Acid Battery"
          : /lithium|lifepo4/.test(
              text
            )
            ? "Lithium Battery"
            : "Battery";

    return {
      category:
        "battery",

      label:
        "Battery",

      subcategory,
    };
  }

  if (
    /inverter/.test(
      text
    )
  ) {
    const subcategory =
      /on grid hybrid|on-grid hybrid/.test(
        text
      )
        ? "On-Grid Hybrid Inverter"
        : /off grid hybrid|off-grid hybrid/.test(
            text
          )
          ? "Off-Grid Hybrid Inverter"
          : /hybrid/.test(
              text
            )
            ? "Hybrid Solar Inverter"
            : /off grid|off-grid/.test(
                text
              )
              ? "Off-Grid Inverter"
              : /on grid|on-grid/.test(
                  text
                )
                ? "On-Grid Inverter"
                : "Solar Inverter";

    return {
      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory,
    };
  }

  return {
    category:
      "component",

    label:
      "Components & Protection",

    subcategory:
      "Solar Accessory",
  };
}

function extractPower(title) {
  const matches = [];

  const regex =
    /\b(\d+(?:\.\d+)?)\s*(kW|W|kWh|Wh|kVA|VA|V|Ah|A|HP)\b/gi;

  for (
    const match of
    title.matchAll(regex)
  ) {
    const normalized =
      `${match[1]}${match[2]}`;

    if (
      !matches.some(
        (item) =>
          item.toLowerCase() ===
          normalized.toLowerCase()
      )
    ) {
      matches.push(
        normalized
      );
    }

    if (
      matches.length >= 3
    ) {
      break;
    }
  }

  return matches.length
    ? matches.join(" / ")
    : "See exact model specification";
}

function bestFor(
  classification
) {
  switch (
    classification.category
  ) {
    case "panel":
      return [
        classification.subcategory,
        "PV Generation",
        "Solar Projects",
      ];

    case "inverter":
      return [
        classification.subcategory,
        "Solar Conversion",
        "System Integration",
      ];

    case "battery":
      return [
        classification.subcategory,
        "Energy Storage",
        "Backup",
      ];

    case "ips":
      return [
        classification.subcategory,
        "Home / Office Backup",
        "Power Continuity",
      ];

    case "portable":
      return [
        "Portable Backup",
        "Outdoor / Emergency",
        "Mobile Power",
      ];

    case "system":
      return [
        classification.subcategory,
        "Complete Solution",
        "System Planning",
      ];

    default:
      return [
        classification.subcategory,
        "Solar Installation",
        "Balance of System",
      ];
  }
}

function appsFor(
  classification
) {
  switch (
    classification.category
  ) {
    case "portable":
      return [
        "home",
        "backup",
        "portable",
      ];

    case "system":
      return [
        "home",
        "business",
        "industrial",
      ];

    case "component":
      return [
        "home",
        "business",
        "industrial",
      ];

    case "ips":
      return [
        "home",
        "business",
        "backup",
      ];

    default:
      return [
        "home",
        "business",
        "industrial",
      ];
  }
}

function roleFor(category) {
  return (
    {
      panel:
        "Generation",

      inverter:
        "Conversion + Control",

      battery:
        "Storage",

      ips:
        "Backup Conversion + Control",

      portable:
        "Portable Storage",

      component:
        "Balance of System",

      system:
        "Complete Solar System",
    }[category] ||
    "Solar Equipment"
  );
}

function collectReferenceImageUrls(
  productLd,
  $,
  base
) {
  const list = [];

  const add = (
    value
  ) => {
    if (!value) {
      return;
    }

    if (
      typeof value ===
      "object"
    ) {
      value =
        value.url ||
        value.contentUrl;
    }

    const normalized =
      normalizeUrl(
        String(value),
        base
      );

    if (
      !normalized ||
      normalized.startsWith(
        "data:"
      )
    ) {
      return;
    }

    if (
      !list.includes(
        normalized
      )
    ) {
      list.push(
        normalized
      );
    }
  };

  safeArray(
    productLd?.image
  ).forEach(add);

  add(
    $(
      'meta[property="og:image"]'
    ).attr(
      "content"
    )
  );

  add(
    $(
      'meta[name="twitter:image"]'
    ).attr(
      "content"
    )
  );

  $(
    ".woocommerce-product-gallery img, .product-images img, .wd-carousel-item img"
  ).each(
    (
      _,
      element
    ) => {
      add(
        $(element).attr(
          "data-large_image"
        )
      );

      add(
        $(element).attr(
          "data-src"
        )
      );

      add(
        $(element).attr(
          "src"
        )
      );
    }
  );

  return list.slice(
    0,
    MAX_GALLERY_IMAGES
  );
}

function parseMoneyNumber(
  value
) {
  if (
    value === null ||
    value === undefined
  ) {
    return null;
  }

  const normalized =
    String(value)
      .replace(
        /,/g,
        ""
      )
      .replace(
        /[^0-9.]/g,
        ""
      )
      .trim();

  if (!normalized) {
    return null;
  }

  const number =
    Number(
      normalized
    );

  return (
    Number.isFinite(
      number
    ) &&
    number >= 100
  )
    ? number
    : null;
}

function priceTextFromLd(
  productLd,
  $
) {
  const offers =
    Array.isArray(
      productLd?.offers
    )
      ? productLd.offers[0]
      : productLd?.offers;

  const price =
    offers?.price ??
    offers?.lowPrice;

  const currency =
    offers?.priceCurrency ||
    "BDT";

  if (
    price !== undefined &&
    price !== null &&
    String(price).trim()
  ) {
    return `${currency} ${String(
      price
    ).trim()}`;
  }

  const dom =
    $(
      ".summary .price, .product-price-summary .price, p.price"
    )
      .first()
      .text()
      .replace(
        /\s+/g,
        " "
      )
      .trim();

  return dom || null;
}

function numericSourcePrice(
  productLd,
  $
) {
  const offers =
    Array.isArray(
      productLd?.offers
    )
      ? productLd.offers[0]
      : productLd?.offers;

  const structured =
    parseMoneyNumber(
      offers?.price ??
      offers?.lowPrice
    );

  if (
    structured !==
    null
  ) {
    return structured;
  }

  const saleCandidates =
    $(
      ".summary .price ins .woocommerce-Price-amount, " +
      ".summary .price ins bdi, " +
      "p.price ins .woocommerce-Price-amount, " +
      "p.price ins bdi"
    )
      .map(
        (
          _,
          element
        ) =>
          parseMoneyNumber(
            $(element).text()
          )
      )
      .get()
      .filter(
        (value) =>
          value !== null
      );

  if (
    saleCandidates.length
  ) {
    return Math.min(
      ...saleCandidates
    );
  }

  const normalCandidates =
    $(
      ".summary .price .woocommerce-Price-amount, " +
      ".summary .price bdi, " +
      "p.price .woocommerce-Price-amount, " +
      "p.price bdi"
    )
      .map(
        (
          _,
          element
        ) =>
          parseMoneyNumber(
            $(element).text()
          )
      )
      .get()
      .filter(
        (value) =>
          value !== null
      );

  if (
    normalCandidates.length
  ) {
    return Math.min(
      ...normalCandidates
    );
  }

  return null;
}

function formatBdtPrice(
  value
) {
  if (
    !Number.isFinite(
      value
    ) ||
    value <= 0
  ) {
    return "Contact for price";
  }

  return `Tk ${new Intl.NumberFormat(
    "en-BD",
    {
      maximumFractionDigits:
        2,
    }
  ).format(value)}`;
}
async function parseProduct(
  source,
  url
) {
  const html =
    await fetchText(
      url
    );

  const $ =
    load(
      html
    );

  const ld =
    findJsonLdProduct(
      $
    );

  const rawTitle =
    decodeHtml(
      ld?.name ||
      $(
        "h1.product_title, h1.entry-title, h1"
      )
        .first()
        .text() ||
      $(
        'meta[property="og:title"]'
      ).attr(
        "content"
      ) ||
      ""
    );

  const title =
    cleanSourceBranding(
      rawTitle
    );

  if (!title) {
    throw new Error(
      "No product title found"
    );
  }

  const breadcrumb =
    decodeHtml(
      $(
        ".woocommerce-breadcrumb, .wd-breadcrumbs, nav.breadcrumb, .breadcrumb"
      )
        .first()
        .text()
    );

  const categoryText =
    decodeHtml(
      $(
        ".posted_in, .product_meta, .product-categories"
      )
        .first()
        .text()
    );

  const classification =
    classify(
      title,
      breadcrumb,
      categoryText
    );

  const brandLabel =
    getBrand(
      ld,
      title,
      $,
      breadcrumb
    );

  const model =
    extractModel(
      ld,
      title
    );

  const referenceImageUrls =
    collectReferenceImageUrls(
      ld,
      $,
      source.origin
    );

  const sourcePriceText =
    priceTextFromLd(
      ld,
      $
    );

  const sourcePrice =
    numericSourcePrice(
      ld,
      $
    );

  const strongKey =
    model
      ? `model:${normalizeText(
          brandLabel
        )}:${normalizeText(
          model
        )}`
      : `name:${normalizeText(
          title
        )}`;

  return {
    source:
      source.key,

    url,

    title,

    brandLabel:
      brandLabel ||
      "Other",

    brand:
      slugify(
        brandLabel ||
        "Other"
      ),

    model,

    sourcePriceText,

    sourcePrice,

    classification,

    power:
      extractPower(
        title
      ),

    referenceImageUrls,

    strongKey,
  };
}

function extensionFromContentType(
  contentType,
  url
) {
  const lower =
    String(
      contentType ||
      ""
    ).toLowerCase();

  if (
    lower.includes(
      "webp"
    )
  ) {
    return ".webp";
  }

  if (
    lower.includes(
      "png"
    )
  ) {
    return ".png";
  }

  if (
    lower.includes(
      "avif"
    )
  ) {
    return ".avif";
  }

  if (
    lower.includes(
      "gif"
    )
  ) {
    return ".gif";
  }

  if (
    lower.includes(
      "jpeg"
    ) ||
    lower.includes(
      "jpg"
    )
  ) {
    return ".jpg";
  }

  try {
    const ext =
      path
        .extname(
          new URL(
            url
          ).pathname
        )
        .toLowerCase();

    if (
      [
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
        ".avif",
        ".gif",
      ].includes(
        ext
      )
    ) {
      return ext ===
        ".jpeg"
        ? ".jpg"
        : ext;
    }
  } catch {
    // Ignore malformed URLs.
  }

  return ".jpg";
}

async function downloadReferenceImage(
  url,
  basename
) {
  const response =
    await fetchWithRetry(
      url,
      {
        headers: {
          accept:
            "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
        },
      }
    );

  const contentType =
    response.headers.get(
      "content-type"
    ) || "";

  if (
    !contentType.startsWith(
      "image/"
    )
  ) {
    throw new Error(
      `Not an image (${contentType || "unknown content-type"})`
    );
  }

  const ext =
    extensionFromContentType(
      contentType,
      url
    );

  const filename =
    `${basename}${ext}`;

  const output =
    path.join(
      REFERENCE_IMAGE_DIR,
      filename
    );

  const bytes =
    Buffer.from(
      await response.arrayBuffer()
    );

  await fs.writeFile(
    output,
    bytes
  );

  return `/assets/products-imported-reference/${filename}`;
}

async function ensureProductionPlaceholder() {
  const output =
    path.join(
      APPROVED_IMAGE_DIR,
      "product-placeholder.svg"
    );

  try {
    await fs.access(
      output
    );

    return;
  } catch {
    // Create below.
  }

  const svg =
`<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="900" viewBox="0 0 1200 900" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="900" fill="#F3F5F4"/>
  <rect x="330" y="210" width="540" height="360" rx="28" fill="#FFFFFF" stroke="#D9DFDC" stroke-width="4"/>
  <circle cx="600" cy="390" r="92" fill="#ECF1EF"/>
  <path d="M565 420L600 350L635 420H565Z" fill="#94A39D"/>
  <rect x="478" y="620" width="244" height="18" rx="9" fill="#CAD3CF"/>
  <text x="600" y="700" text-anchor="middle" fill="#5E6A65" font-size="38" font-family="Arial, Helvetica, sans-serif">DESH SOLAR</text>
  <text x="600" y="752" text-anchor="middle" fill="#89938F" font-size="25" font-family="Arial, Helvetica, sans-serif">Product image coming soon</text>
</svg>
`;

  await fs.writeFile(
    output,
    svg,
    "utf8"
  );
}

async function getExistingReferenceImages(
  id
) {
  try {
    const files =
      await fs.readdir(
        REFERENCE_IMAGE_DIR
      );

    const prefix =
      `${id}-`;

    return files
      .filter(
        (file) =>
          file.startsWith(
            prefix
          ) &&
          IMAGE_EXTENSIONS.has(
            path
              .extname(
                file
              )
              .toLowerCase()
          )
      )
      .sort()
      .slice(
        0,
        MAX_GALLERY_IMAGES
      )
      .map(
        (file) =>
          `/assets/products-imported-reference/${file}`
      );
  } catch {
    return [];
  }
}

async function syncReferenceImages(
  product,
  id,
  failures
) {
  const existing =
    await getExistingReferenceImages(
      id
    );

  if (
    !DOWNLOAD_REFERENCE_IMAGES
  ) {
    return existing;
  }

  if (
    !product.referenceImageUrls.length
  ) {
    return existing;
  }

  await fs.mkdir(
    REFERENCE_IMAGE_DIR,
    {
      recursive:
        true,
    }
  );

  const gallery =
    [];

  for (
    let index = 0;
    index <
    product.referenceImageUrls.length;
    index += 1
  ) {
    try {
      const local =
        await downloadReferenceImage(
          product.referenceImageUrls[
            index
          ],
          `${id}-${index + 1}`
        );

      gallery.push(
        local
      );

      await sleep(
        Math.max(
          80,
          Math.round(
            REQUEST_DELAY_MS /
            2
          )
        )
      );
    } catch (error) {
      failures.push({
        id,

        name:
          product.title,

        imageUrl:
          product.referenceImageUrls[
            index
          ],

        error:
          error.message,
      });
    }
  }

  return gallery.length
    ? gallery
    : existing;
}

function escapeRegex(
  value
) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

function approvedImageSort(
  prefixes
) {
  return (
    a,
    b
  ) => {
    const aBase =
      path
        .basename(
          a,
          path.extname(
            a
          )
        )
        .toLowerCase();

    const bBase =
      path
        .basename(
          b,
          path.extname(
            b
          )
        )
        .toLowerCase();

    const rank =
      (base) => {
        for (
          let index = 0;
          index <
          prefixes.length;
          index += 1
        ) {
          const prefix =
            prefixes[
              index
            ];

          if (
            base ===
            prefix
          ) {
            return (
              index *
              100
            );
          }

          const suffix =
            base.match(
              new RegExp(
                `^${escapeRegex(
                  prefix
                )}-(\\d+)$`
              )
            );

          if (
            suffix
          ) {
            return (
              index *
              100 +
              Number(
                suffix[
                  1
                ]
              )
            );
          }
        }

        return 999999;
      };

    return (
      rank(
        aBase
      ) -
      rank(
        bBase
      ) ||
      a.localeCompare(
        b
      )
    );
  };
}

async function resolveApprovedProductImages(
  product,
  id
) {
  try {
    const files =
      await fs.readdir(
        APPROVED_IMAGE_DIR
      );

    const friendlyPrefix =
      slugify(
        `${product.brandLabel}-${product.model || product.title}`
      )
        .toLowerCase();

    const titlePrefix =
      slugify(
        product.title
      )
        .toLowerCase();

    const idPrefix =
      id.toLowerCase();

    const prefixes = [
      friendlyPrefix,
      titlePrefix,
      idPrefix,
    ].filter(
      (
        value,
        index,
        array
      ) =>
        value &&
        array.indexOf(
          value
        ) ===
          index
    );

    const matches =
      files
        .filter(
          (file) => {
            const ext =
              path
                .extname(
                  file
                )
                .toLowerCase();

            if (
              !IMAGE_EXTENSIONS.has(
                ext
              )
            ) {
              return false;
            }

            const base =
              path
                .basename(
                  file,
                  ext
                )
                .toLowerCase();

            return prefixes.some(
              (
                prefix
              ) =>
                base ===
                  prefix ||
                new RegExp(
                  `^${escapeRegex(
                    prefix
                  )}-\\d+$`
                ).test(
                  base
                )
            );
          }
        )
        .sort(
          approvedImageSort(
            prefixes
          )
        )
        .slice(
          0,
          MAX_GALLERY_IMAGES
        )
        .map(
          (file) =>
            `/assets/products/${file}`
        );

    return {
      main:
        matches[0] ||
        APPROVED_PLACEHOLDER_PUBLIC_PATH,

      gallery:
        matches,

      prefix:
        friendlyPrefix,
    };
  } catch {
    return {
      main:
        APPROVED_PLACEHOLDER_PUBLIC_PATH,

      gallery:
        [],

      prefix:
        slugify(
          `${product.brandLabel}-${product.model || product.title}`
        ),
    };
  }
}

function csvEscape(
  value
) {
  const text =
    value === null ||
    value === undefined
      ? ""
      : String(
          value
        );

  return `"${text.replaceAll(
    '"',
    '""'
  )}"`;
}

function toCsv(
  rows,
  headers
) {
  return (
    [
      headers
        .map(
          csvEscape
        )
        .join(
          ","
        ),

      ...rows.map(
        (row) =>
          headers
            .map(
              (key) =>
                csvEscape(
                  row[
                    key
                  ]
                )
            )
            .join(
              ","
            )
      ),
    ].join(
      "\n"
    ) +
    "\n"
  );
}

function jaccard(
  a,
  b
) {
  const A =
    new Set(
      normalizeText(
        a
      )
        .split(
          " "
        )
        .filter(
          (item) =>
            item.length >
            1
        )
    );

  const B =
    new Set(
      normalizeText(
        b
      )
        .split(
          " "
        )
        .filter(
          (item) =>
            item.length >
            1
        )
    );

  if (
    !A.size ||
    !B.size
  ) {
    return 0;
  }

  const intersection =
    [...A].filter(
      (item) =>
        B.has(
          item
        )
    ).length;

  const union =
    new Set([
      ...A,
      ...B,
    ]).size;

  return union
    ? intersection /
      union
    : 0;
}

async function readExistingNames() {
  try {
    const text =
      await fs.readFile(
        BASE_PRODUCTS,
        "utf8"
      );

    const names =
      [];

    for (
      const match of
      text.matchAll(
        /(?:"name"|name)\s*:\s*["'`]([^"'`]+)["'`]/g
      )
    ) {
      if (
        match[
          1
        ] &&
        !names.includes(
          match[
            1
          ]
        )
      ) {
        names.push(
          match[
            1
          ]
        );
      }
    }

    return names;
  } catch {
    return [];
  }
}

function tsString(
  value
) {
  return JSON.stringify(
    value,
    null,
    2
  );
}

function productToGeneratedRecord(
  item,
  index
) {
  const classification =
    item.classification;

  const validPrices =
    item.sourcePrices.filter(
      (value) =>
        Number.isFinite(
          value
        ) &&
        value > 0
    );

  const lowestSourcePrice =
    validPrices.length
      ? Math.min(
          ...validPrices
        )
      : null;

  return {
    id:
      item.id,

    name:
      cleanSourceBranding(
        item.title
      ),

    category:
      classification.category,

    categoryLabel:
      classification.label,

    subcategory:
      classification.subcategory,

    brand:
      item.brand,

    brandLabel:
      item.brandLabel,

    model:
      item.model ||
      undefined,

    power:
      item.power,

    priceText:
      lowestSourcePrice !==
      null
        ? formatBdtPrice(
            lowestSourcePrice
          )
        : "Contact for price",

    price:
      lowestSourcePrice,

    oldPriceText:
      null,

    oldPrice:
      null,

    apps:
      appsFor(
        classification
      ),

    search:
      normalizeText(
        `${cleanSourceBranding(
          item.title
        )} ${item.brandLabel} ${
          item.model ||
          ""
        } ${classification.label} ${classification.subcategory} ${item.power}`
      ),

    warranty:
      "Confirm current manufacturer / Desh Solar warranty",

    image:
      item.approvedImages.main,

    importedGallery:
      item.approvedImages.gallery,

    role:
      roleFor(
        classification.category
      ),

    bestFor:
      bestFor(
        classification
      ),

    featuredOrder:
      10000 +
      index,

    sourceSites:
      item.sources,

    sourceUrls:
      item.sourceUrls,

    sourcePriceText:
      item.sourcePriceTexts
        .filter(
          Boolean
        )
        .join(
          " | "
        ) ||
      null,

    importStatus:
      item.model &&
      item.approvedImages
        .gallery.length
        ? "ready"
        : "review",
  };
}

/**
 * DESH_SOLAR_CROWN_CANONICAL_NORMALIZATION_V1
 */
function applyCrownCanonicalNormalization(
  input
) {
  const item = {
    ...input,
  };

  const rawBrand =
    String(
      item.brandLabel ||
        ""
    ).trim();

  if (
    !/^crown(?:\s+micro)?$/i.test(
      rawBrand
    )
  ) {
    return item;
  }

  item.brandLabel =
    "Crown Micro";

  item.brand =
    slugify(
      item.brandLabel
    );

  const sourceText =
    `${item.title || ""} ${item.model || ""}`
      .replace(
        /\s+/g,
        " "
      )
      .trim();

  const lower =
    sourceText.toLowerCase();

  let canonicalModel =
    item.model || "";

  let canonicalTitle =
    item.title;

  let classification =
    item.classification;

  if (
    /12\.8\s*v/.test(
      lower
    ) &&
    /100\s*ah/.test(
      lower
    ) &&
    /lithium|lifepo4/.test(
      lower
    )
  ) {
    canonicalModel =
      "CMLB-12.8V-100";

    canonicalTitle =
      "Crown Micro CMLB-12.8V-100 12.8V 100Ah LiFePO4 Battery";

    classification = {
      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    };
  } else if (
    /12\.8\s*v/.test(
      lower
    ) &&
    /200\s*ah/.test(
      lower
    ) &&
    /lithium|lifepo4/.test(
      lower
    )
  ) {
    canonicalModel =
      "CMLB-12.8V-200";

    canonicalTitle =
      "Crown Micro CMLB-12.8V-200 12.8V 200Ah LiFePO4 Battery";

    classification = {
      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    };
  } else if (
    /25\.6\s*v/.test(
      lower
    ) &&
    /100\s*ah/.test(
      lower
    ) &&
    /lithium|lifepo4/.test(
      lower
    )
  ) {
    canonicalModel =
      "CMLB-25.6V-100";

    canonicalTitle =
      "Crown Micro CMLB-25.6V-100 25.6V 100Ah LiFePO4 Battery";

    classification = {
      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    };
  }

  if (
    /arceus/.test(
      lower
    ) &&
    /5\.8\s*kw/.test(
      lower
    )
  ) {
    canonicalModel =
      "ARCEUS-5.8KW";

    canonicalTitle =
      "Crown Micro ARCEUS-5.8KW 48V PV-6000W MPPT Solar Inverter";

    classification = {
      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "Off-Grid Hybrid Inverter",
    };
  } else if (
    /xavier/.test(
      lower
    ) &&
    /(?:^|[^0-9.])3\s*kw\b/.test(
      lower
    ) &&
    /24\s*v/.test(
      lower
    )
  ) {
    canonicalModel =
      "X-3KW-PF1";

    canonicalTitle =
      "Crown Micro Xavier X-3KW-PF1 PV-3000 24V Solar Inverter";

    classification = {
      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "Off-Grid Hybrid Inverter",
    };
  } else if (
    /xavier/.test(
      lower
    ) &&
    /(?:^|[^0-9.])4\s*kw\b/.test(
      lower
    ) &&
    /24\s*v/.test(
      lower
    )
  ) {
    canonicalModel =
      "XAVIER-II-4KW";

    canonicalTitle =
      "Crown Micro XAVIER-II-4KW 24V PV-5000W MPPT Solar Inverter";

    classification = {
      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "Off-Grid Hybrid Inverter",
    };
  }

  item.model =
    canonicalModel;

  item.title =
    canonicalTitle;

  item.classification =
    classification;

  item.strongKey =
    item.model
      ? `model:${normalizeText(
          item.brandLabel
        )}:${normalizeText(
          item.model
        )}`
      : `name:${normalizeText(
          item.title
        )}`;

  return item;
}

/**
 * DESH_SOLAR_SAKO_CANONICAL_NORMALIZATION_V1
 */
function applySakoCanonicalNormalization(input) {
  const item = { ...input };

  if (
    !/^sako$/i.test(
      String(item.brandLabel || "").trim()
    )
  ) {
    return item;
  }

  item.brandLabel = "SAKO";
  item.brand = slugify(item.brandLabel);

  const text =
    `${item.title || ""} ${item.model || ""}`
      .replace(/[-Ã¢â‚¬â€œÃ¢â‚¬â€]/g, "-")
      .replace(/\s+/g, " ")
      .trim();

  const lower = text.toLowerCase();

  const has = (pattern) =>
    pattern.test(lower);

  const setCanonical = ({
    model,
    title,
    category,
    label,
    subcategory,
  }) => {
    if (model) {
      item.model = model;
    }

    if (title) {
      item.title = title;
    }

    if (category) {
      item.classification = {
        category,
        label:
          label ||
          item.classification?.label ||
          category,
        subcategory:
          subcategory ||
          item.classification?.subcategory ||
          "",
      };
    }
  };

  if (
    !has(/li[-\s]*sun/) &&
    has(/12(?:\.8)?\s*v/) &&
    has(/100\s*ah/) &&
    has(/lifepo|lithium/)
  ) {
    setCanonical({
      model: "LI-MAX-12.8V100AH",
      title:
        "SAKO Li-Max 12.8V 100Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    !has(/li[-\s]*sun/) &&
    has(/12\.8\s*v/) &&
    has(/200\s*ah/) &&
    has(/lifepo|lithium/)
  ) {
    setCanonical({
      model: "LI-MAX-12.8V200AH",
      title:
        "SAKO Li-Max 12.8V 200Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    !has(/li[-\s]*sun/) &&
    has(/25\.6\s*v/) &&
    has(/100\s*ah/) &&
    has(/lifepo|lithium/)
  ) {
    setCanonical({
      model: "LI-MAX-25.6V100AH",
      title:
        "SAKO Li-Max 25.6V 100Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  }

  if (
    has(/li[-\s]*sun/) &&
    has(/25\.6\s*v/) &&
    has(/100\s*ah/)
  ) {
    setCanonical({
      model: "SK-25.6V100AH",
      title:
        "SAKO Li-Sun 25.6V 100Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    has(/li[-\s]*sun/) &&
    has(/25\.6\s*v/) &&
    has(/200\s*ah/)
  ) {
    setCanonical({
      model: "SK-25.6V200AH",
      title:
        "SAKO Li-Sun 25.6V 200Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    has(/li[-\s]*sun/) &&
    has(/51\.2\s*v/) &&
    has(/100\s*ah/)
  ) {
    setCanonical({
      model: "SK-51.2V100AH",
      title:
        "SAKO Li-Sun 51.2V 100Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    has(/li[-\s]*sun/) &&
    has(/51\.2\s*v/) &&
    has(/200\s*ah/)
  ) {
    setCanonical({
      model: "SK-51.2V200AH",
      title:
        "SAKO Li-Sun 51.2V 200Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  } else if (
    has(/li[-\s]*sun/) &&
    has(/51\.2\s*v/) &&
    has(/300\s*ah/)
  ) {
    setCanonical({
      model: "SK-51.2V300AH",
      title:
        "SAKO Li-Sun 51.2V 300Ah LiFePO4 Lithium Battery",
      category: "battery",
      label: "Battery",
      subcategory: "Lithium Battery",
    });
  }

  if (
    has(/e[-\s]*sun/) &&
    has(/1\.2\s*k(?:va|w)?/)
  ) {
    setCanonical({
      model: "E-SUN-1.2K",
      title:
        "SAKO E-SUN 1.2K 12V Off-Grid Hybrid Inverter",
      category: "inverter",
      label: "Solar Inverter",
      subcategory:
        "Off-Grid Hybrid Inverter",
    });
  } else if (
    has(/e[-\s]*sun/) &&
    has(/(?:^|[^0-9.])2\s*k(?:va|w)?/) &&
    has(/12\s*v/)
  ) {
    setCanonical({
      model: "E-SUN-2K",
      title:
        "SAKO E-SUN 2K 12V Off-Grid Hybrid Inverter",
      category: "inverter",
      label: "Solar Inverter",
      subcategory:
        "Off-Grid Hybrid Inverter",
    });
  } else if (
    has(/e[-\s]*sun/) &&
    has(/(?:^|[^0-9.])3(?:\.0)?\s*k(?:va|w)?/) &&
    has(/24\s*v/)
  ) {
    setCanonical({
      model: "E-SUN-3K",
      title:
        "SAKO E-SUN 3K 24V Off-Grid Hybrid Inverter",
      category: "inverter",
      label: "Solar Inverter",
      subcategory:
        "Off-Grid Hybrid Inverter",
    });
  } else if (
    has(/e[-\s]*sun/) &&
    has(/4\.2\s*kva/) &&
    has(/24\s*v/)
  ) {
    setCanonical({
      model: "E-SUN-4.2KVA",
      title:
        "SAKO E-SUN 4.2KVA 24V Off-Grid Hybrid Inverter",
      category: "inverter",
      label: "Solar Inverter",
      subcategory:
        "Off-Grid Hybrid Inverter",
    });
  }

  if (
    has(/sunon[-\s]*v/) &&
    has(/4\.5\s*k/) &&
    has(/24\s*v/)
  ) {
    setCanonical({
      model: "SUNON-V-4.5K",
      title:
        "SAKO SUNON-V 4.5K 24V Off-Grid Hybrid Inverter",
      category: "inverter",
      label: "Solar Inverter",
      subcategory:
        "Off-Grid Hybrid Inverter",
    });
  }

  if (
    has(/alpha[-\s]*w[-\s]*ess/) &&
    has(/300\s*w/)
  ) {
    setCanonical({
      model:
        "ALPHA-W-ESS-300W",
      title:
        "SAKO Alpha-W ESS 300W Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  } else if (
    has(/alpha[-\s]*w[-\s]*ess/) &&
    has(/500\s*w/)
  ) {
    setCanonical({
      model:
        "ALPHA-W-ESS-500W",
      title:
        "SAKO Alpha-W ESS 500W Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  } else if (
    has(/alpha[-\s]*w[-\s]*ess/) &&
    has(/1000\s*w/)
  ) {
    setCanonical({
      model:
        "ALPHA-W-ESS-1000W",
      title:
        "SAKO Alpha-W ESS 1000W Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  }

  if (
    !has(/alpha[-\s]*w/) &&
    has(/ess/) &&
    has(/300\s*w/) &&
    has(/900\s*wh/)
  ) {
    setCanonical({
      model:
        "RES-300W-900Wh",
      title:
        "SAKO Alpha-RSS 300W 900Wh Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  } else if (
    !has(/alpha[-\s]*w/) &&
    has(/ess/) &&
    has(/500\s*w/) &&
    has(/1\s*kwh/)
  ) {
    setCanonical({
      model:
        "RES-500W-1kWh",
      title:
        "SAKO Alpha-RSS 500W 1kWh Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  } else if (
    !has(/alpha[-\s]*w/) &&
    has(/ess/) &&
    has(/1000\s*w/) &&
    has(/2\s*kwh/)
  ) {
    setCanonical({
      model:
        "RES-1000W-2kWh",
      title:
        "SAKO Alpha-RSS 1000W 2kWh Portable Power Station",
      category:
        "portable",
      label:
        "Portable Power",
      subcategory:
        "Portable Power Station",
    });
  }

  if (
    has(/svc/) &&
    has(/10\s*kva/)
  ) {
    setCanonical({
      model:
        "SVC-N-10000VA",
      title:
        "SAKO SVC-N-10000VA 10kVA Single Phase Servo Automatic Voltage Stabilizer",
      category:
        "component",
      label:
        "Components & Protection",
      subcategory:
        "AVR / Voltage Stabilizer",
    });
  }

  item.power =
    extractPower(
      item.title
    );

  item.strongKey =
    item.model
      ? `model:${normalizeText(
          item.brandLabel
        )}:${normalizeText(
          item.model
        )}`
      : `name:${normalizeText(
          item.title
        )}`;

  return item;
}

/**
 * DESH_SOLAR_SOLIS_CANONICAL_NORMALIZATION_V1
 */
function applySolisCanonicalNormalization(
  input
) {
  const item = {
    ...input,
  };

  if (
    !/^solis$/i.test(
      String(
        item.brandLabel ||
        ""
      ).trim()
    )
  ) {
    return item;
  }

  item.brandLabel =
    "Solis";

  item.brand =
    slugify(
      item.brandLabel
    );

  const title =
    String(
      item.title ||
      ""
    )
      .replace(
        /\s+/g,
        " "
      )
      .trim();

  const sourceText =
    `${title} ${item.model || ""}`
      .replace(
        /[Ã¢â‚¬â€œÃ¢â‚¬â€]/g,
        "-"
      )
      .replace(
        /\s+/g,
        " "
      )
      .trim();

  const lower =
    sourceText.toLowerCase();

  const has =
    (pattern) =>
      pattern.test(
        lower
      );

  const setCanonical = ({
    model,
    title:
      canonicalTitle,
    category,
    label,
    subcategory,
  }) => {
    if (
      model !==
      undefined
    ) {
      item.model =
        model;
    }

    if (
      canonicalTitle
    ) {
      item.title =
        canonicalTitle;
    }

    if (category) {
      item.classification = {
        category,

        label:
          label ||
          item.classification
            ?.label ||
          category,

        subcategory:
          subcategory ||
          item.classification
            ?.subcategory ||
          "",
      };
    }
  };

  if (
    (
      has(
        /3\s*kw/
      ) ||
      has(
        /3k\b/
      )
    ) &&
    has(
      /total package price/
    )
  ) {
    setCanonical({
      model:
        "",

      title:
        "Solis 3kW Hybrid Solar System Package",

      category:
        "system",

      label:
        "Complete System",

      subcategory:
        "Solar Package",
    });
  } else if (
    (
      has(
        /6\s*kw/
      ) ||
      has(
        /6k\b/
      )
    ) &&
    has(
      /total package price/
    )
  ) {
    setCanonical({
      model:
        "",

      title:
        "Solis 6kW Hybrid Solar System Package",

      category:
        "system",

      label:
        "Complete System",

      subcategory:
        "Solar Package",
    });
  } else if (
    has(/s6[-\s]*eh1p3k[-\s]*l[-\s]*plus/)
  ) {
    setCanonical({
      model: "S6-EH1P3K-L-PLUS",
      title:
        "Solis 3kW Single Phase Hybrid Solar Inverter S6-EH1P3K-L-PLUS",
      category: "inverter",
      label: "Solar Inverter",
      subcategory: "On-Grid Hybrid Inverter",
    });
  } else if (
    has(/s6[-\s]*eh1p5k[-\s]*l[-\s]*plus/)
  ) {
    setCanonical({
      model: "S6-EH1P5K-L-PLUS",
      title:
        "Solis 5kW Single Phase Hybrid Solar Inverter S6-EH1P5K-L-PLUS",
      category: "inverter",
      label: "Solar Inverter",
      subcategory: "On-Grid Hybrid Inverter",
    });
  } else if (
    has(/s6[-\s]*eh1p6k[-\s]*l[-\s]*plus/)
  ) {
    setCanonical({
      model: "S6-EH1P6K-L-PLUS",
      title:
        "Solis 6kW Single Phase Hybrid Solar Inverter S6-EH1P6K-L-PLUS",
      category: "inverter",
      label: "Solar Inverter",
      subcategory: "On-Grid Hybrid Inverter",
    });
  } else if (
    has(/s6[-\s]*eh1p8k[-\s]*l[-\s]*plus/)
  ) {
    setCanonical({
      model: "S6-EH1P8K-L-PLUS",
      title:
        "Solis 8kW Single Phase Hybrid Solar Inverter S6-EH1P8K-L-PLUS",
      category: "inverter",
      label: "Solar Inverter",
      subcategory: "On-Grid Hybrid Inverter",
    });
  } else if (
    (
      has(
        /intellihome[-\s]*5kwh[-\s]*od/
      ) ||
      (
        has(
          /5\s*kwh/
        ) &&
        has(
          /51\.2\s*v/
        ) &&
        has(
          /battery/
        )
      )
    ) &&
    !has(
      /16\s*kwh/
    )
  ) {
    setCanonical({
      model:
        "IntelliHome-5kWh-OD",

      title:
        "Solis IntelliHome-5kWh-OD 51.2V 100Ah 5kWh LiFePO4 Battery",

      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    });
  } else if (
    has(
      /intellihome[-\s]*16kwh[-\s]*od/
    ) ||
    (
      has(
        /16\s*kwh/
      ) &&
      has(
        /51\.2\s*v/
      ) &&
      has(
        /battery/
      )
    )
  ) {
    setCanonical({
      model:
        "IntelliHome-16kWh-OD",

      title:
        "Solis IntelliHome-16kWh-OD 51.2V 314Ah 16kWh LiFePO4 Battery",

      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    });
  } else if (
    has(
      /flexcore[-\s]*id/
    ) &&
    (
      has(
        /60\.27\s*kwh/
      ) ||
      has(
        /60\s*kwh/
      )
    )
  ) {
    setCanonical({
      model:
        "FlexCore-ID-60kWh",

      title:
        "Solis FlexCore-ID-60kWh 60.27kWh High Voltage LFP Battery System",

      category:
        "battery",

      label:
        "Battery",

      subcategory:
        "Lithium Battery",
    });
  } else if (
    has(
      /18\s*kw/
    ) &&
    has(
      /single phase/
    ) &&
    (
      has(
        /low voltage energy storage/
      ) ||
      has(
        /s6[-\s]*eh1p18k03[-\s]*nv[-\s]*yd[-\s]*l/
      )
    )
  ) {
    setCanonical({
      model:
        "S6-EH1P18K03-NV-YD-L",

      title:
        "Solis 18kW Single Phase Hybrid Inverter S6-EH1P18K03-NV-YD-L",

      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "On-Grid Hybrid Inverter",
    });
  } else if (
    has(
      /12\s*kw/
    ) &&
    has(
      /three phase/
    ) &&
    has(
      /hybrid/
    )
  ) {
    setCanonical({
      model:
        "S6-EH3P12K02-NV-YD-L",

      title:
        "Solis 12kW Three Phase 48V Hybrid Inverter S6-EH3P12K02-NV-YD-L",

      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "On-Grid Hybrid Inverter",
    });
  } else if (
    has(
      /15\s*kw/
    ) &&
    has(
      /three phase/
    ) &&
    has(
      /hybrid/
    )
  ) {
    setCanonical({
      model:
        "S6-EH3P15K02-NV-YD-L",

      title:
        "Solis 15kW Three Phase 48V Hybrid Inverter S6-EH3P15K02-NV-YD-L",

      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "On-Grid Hybrid Inverter",
    });
  } else if (
    has(
      /18\s*kw/
    ) &&
    has(
      /three phase/
    ) &&
    has(
      /hybrid/
    )
  ) {
    setCanonical({
      model:
        "S6-EH3P18K02-NV-YD-L",

      title:
        "Solis 18kW Three Phase 48V Hybrid Inverter S6-EH3P18K02-NV-YD-L",

      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "On-Grid Hybrid Inverter",
    });
  } else if (
    has(
      /50\s*kw/
    ) &&
    has(
      /three phase/
    ) &&
    has(
      /hybrid/
    )
  ) {
    setCanonical({
      model:
        "S6-EH3P50K-H",

      title:
        "Solis 50kW Three Phase High Voltage Hybrid Inverter S6-EH3P50K-H",

      category:
        "inverter",

      label:
        "Solar Inverter",

      subcategory:
        "On-Grid Hybrid Inverter",
    });
  }

  item.power =
    extractPower(
      item.title
    );

  item.strongKey =
    item.model
      ? `model:${normalizeText(
          item.brandLabel
        )}:${normalizeText(
          item.model
        )}`
      : `name:${normalizeText(
          item.title
        )}`;

  return item;
}

async function main() {
  await fs.mkdir(
    REPORT_DIR,
    {
      recursive:
        true,
    }
  );

  await fs.mkdir(
    APPROVED_IMAGE_DIR,
    {
      recursive:
        true,
    }
  );

  if (
    DOWNLOAD_REFERENCE_IMAGES
  ) {
    await fs.mkdir(
      REFERENCE_IMAGE_DIR,
      {
        recursive:
          true,
      }
    );
  }

  await ensureProductionPlaceholder();

  const allDiscovered =
    [];

  for (
    const source of
    SOURCES
  ) {
    const urls = [
      ...(
        await discoverProducts(
          source
        )
      ),
    ];

    const limited =
      MAX_PRODUCTS > 0
        ? urls.slice(
            0,
            MAX_PRODUCTS
          )
        : urls;

    console.log(
      `${source.key}: reading ${limited.length} product pages ...`
    );

    let done =
      0;

    for (
      const url of
      limited
    ) {
      try {
        const parsed =
          await parseProduct(
            source,
            url
          );

        allDiscovered.push(
          applySolisCanonicalNormalization(
            applySakoCanonicalNormalization(
              applyCrownCanonicalNormalization(
                parsed
              )
            )
          )
        );
      } catch (
        error
      ) {
        console.warn(
          `\nSkip ${url}: ${error.message}`
        );
      }

      done +=
        1;

      process.stdout.write(
        `\r${source.key}: ${done}/${limited.length} read   `
      );

      await sleep(
        REQUEST_DELAY_MS
      );
    }

    process.stdout.write(
      "\n"
    );
  }

  const duplicateRows =
    [];

  const merged =
    new Map();

  for (
    const item of
    allDiscovered
  ) {
    const existing =
      merged.get(
        item.strongKey
      );

    if (
      !existing
    ) {
      merged.set(
        item.strongKey,
        {
          ...item,

          sources: [
            item.source,
          ],

          sourceUrls: [
            item.url,
          ],

          sourcePrices: [
            item.sourcePrice,
          ],

          sourcePriceTexts: [
            item.sourcePriceText,
          ],

          referenceImageUrls: [
            ...item.referenceImageUrls,
          ],
        }
      );

      continue;
    }

    duplicateRows.push({
      key:
        item.strongKey,

      keptName:
        existing.title,

      duplicateName:
        item.title,

      keptSource:
        existing.sources.join(
          " + "
        ),

      duplicateSource:
        item.source,

      keptUrl:
        existing.sourceUrls[
          0
        ],

      duplicateUrl:
        item.url,
    });

    if (
      !existing.sources.includes(
        item.source
      )
    ) {
      existing.sources.push(
        item.source
      );
    }

    if (
      !existing.sourceUrls.includes(
        item.url
      )
    ) {
      existing.sourceUrls.push(
        item.url
      );
    }

    existing.sourcePrices.push(
      item.sourcePrice
    );

    existing.sourcePriceTexts.push(
      item.sourcePriceText
    );

    for (
      const image of
      item.referenceImageUrls
    ) {
      if (
        !existing.referenceImageUrls.includes(
          image
        ) &&
        existing.referenceImageUrls.length <
          MAX_GALLERY_IMAGES
      ) {
        existing.referenceImageUrls.push(
          image
        );
      }
    }
  }

  // DESH_SOLAR_SUNTEC_CONSOLIDATION_V1_START
  // Merge exact SUNTEC Newgen duplicate records, retaining all supplier prices/URLs.
  const suntecConsolidationPairs = [
    {
      "keep": "ext-suntec-suntec-newgen-2kva-1600w-12v-off-grid-hybrid-inverter-499cffce",
      "drop": "ext-other-suntec-2kva-1600w-12v-off-grid-hybrid-inverter-940ccaa2",
      "label": "SUNTEC Newgen 2KVA 1600W 12V",
      "power": "2KVA / 1600W / 12V"
    },
    {
      "keep": "ext-suntec-suntec-newgen-4kva-3200w-24v-off-grid-hybrid-inverter-8f38c36a",
      "drop": "ext-other-suntec-4kva-3200w-24v-off-grid-hybrid-inverter-88ec9480",
      "label": "SUNTEC Newgen 4KVA 3200W 24V",
      "power": "4KVA / 3200W / 24V"
    }
  ];
  for (const pair of suntecConsolidationPairs) {
    const byId = (id) => [...merged.entries()].filter(([, item]) => item.id === id);
    const canonicalMatches = byId(pair.keep);
    const duplicateMatches = byId(pair.drop);
    if (canonicalMatches.length !== 1 || duplicateMatches.length !== 1) {
      throw new Error(`SUNTEC consolidation source mismatch: ${pair.label}`);
    }
    const [canonicalKey, kept] = canonicalMatches[0];
    const [duplicateKey, retired] = duplicateMatches[0];
    if (canonicalKey === duplicateKey || kept.power !== pair.power || retired.power !== pair.power ||
        kept.brand !== "suntec" || retired.brand !== "other" ||
        kept.brandLabel !== "SUNTEC" || retired.brandLabel !== "Other") {
      throw new Error(`SUNTEC consolidation identity mismatch: ${pair.label}`);
    }
    for (const item of [kept, retired]) {
      if (item.sources.length !== item.sourceUrls.length ||
          item.sourcePrices.length !== item.sourceUrls.length ||
          item.sourcePriceTexts.length !== item.sourceUrls.length) {
        throw new Error(`SUNTEC supplier arrays are not aligned: ${pair.label}`);
      }
    }
    for (let j = 0; j < retired.sourceUrls.length; j++) {
      if (kept.sourceUrls.includes(retired.sourceUrls[j])) continue;
      kept.sourceUrls.push(retired.sourceUrls[j]);
      kept.sources.push(retired.sources[j]);
      kept.sourcePrices.push(retired.sourcePrices[j]);
      kept.sourcePriceTexts.push(retired.sourcePriceTexts[j]);
    }
    // No reseller reference images are added; the approved image remains unchanged.
    merged.delete(duplicateKey);
    duplicateRows.push({
      key: `suntec-manual-${pair.keep}`,
      keptName: kept.title, duplicateName: retired.title,
      keptSource: kept.sources.join(" + "), duplicateSource: retired.sources.join(" + "),
      keptUrl: kept.sourceUrls[0], duplicateUrl: retired.sourceUrls[0],
    });
  }
  // DESH_SOLAR_SUNTEC_CONSOLIDATION_V1_END

  // DESH_SOLAR_SRNE_HC_BRAND_FIX_V1_START
  // Correct SRNE HC PWM brand classification without changing IDs, prices or image mappings.
  const srneHcBrandCorrections = new Map([
    ["ext-other-solar-charge-controller-10a-new-pwm-hc-series-5aa0fef8", { name: "Solar Charge Controller 10A New PWM HC series", source: "https://ipsbazarbd.com/product/solar-charge-controller-10a/", model: "HC2410" }],
    ["ext-other-solar-charge-controller-20a-new-pwm-hc-series-de14e6ca", { name: "Solar Charge Controller 20A New PWM HC series", source: "https://ipsbazarbd.com/product/solar-charge-controller-20a/", model: "HC2420" }],
    ["ext-other-solar-charge-controller-30a-new-pwm-hc-series-caf569dc", { name: "Solar Charge Controller 30A New PWM HC series", source: "https://ipsbazarbd.com/product/solar-charge-controller-30a/", model: "HC2430" }],
    ["ext-other-solar-charge-controller-40a-new-pwm-hc-series-6bae293f", { name: "Solar Charge Controller 40A New PWM HC series", source: "https://ipsbazarbd.com/product/solar-charge-controller-40a-new-pwm-hc-series/", model: null }],
  ]);
  const srneHcSeen = new Set();
  for (const item of merged.values()) {
    const correction = srneHcBrandCorrections.get(item.id);
    if (!correction) continue;
    if (srneHcSeen.has(item.id) || item.title !== correction.name ||
        item.brand !== "other" || item.brandLabel !== "Other" ||
        item.classification.category !== "component" ||
        item.classification.subcategory !== "Charge Controller" ||
        !item.sourceUrls.includes(correction.source)) {
      throw new Error(`SRNE HC classification source mismatch: ${item.id}`);
    }
    srneHcSeen.add(item.id);
    item.brand = "srne";
    item.brandLabel = "SRNE";
    if (correction.model) item.model = correction.model;
  }
  if (srneHcSeen.size !== srneHcBrandCorrections.size) {
    throw new Error("SRNE HC classification: expected exactly four source records");
  }
  // DESH_SOLAR_SRNE_HC_BRAND_FIX_V1_END

  const unique = [
    ...merged.values(),
  ].sort(
    (
      a,
      b
    ) =>
      a.classification.category.localeCompare(
        b.classification.category
      ) ||
      a.brandLabel.localeCompare(
        b.brandLabel
      ) ||
      a.title.localeCompare(
        b.title
      )
  );


  // DESH_SOLAR_SMARTEN_NOVA_1100_TITLE_V1_START
  const smarten1100TitleRecords = unique.filter(
    item => item.id === "ext-smarten-smarten-ips-nova-1100va-machine-only-bes-bee91c46"
  );
  if (smarten1100TitleRecords.length !== 1 ||
      !/nova\s*1100\s*va/i.test(smarten1100TitleRecords[0].title) ||
      !/machine\s*only/i.test(smarten1100TitleRecords[0].title)) {
    throw new Error("Smarten NOVA 1100VA source mismatch");
  }
  smarten1100TitleRecords[0].title = "Smarten NOVA 1100VA IPS/UPS (Machine Only)";
  // DESH_SOLAR_SMARTEN_NOVA_1100_TITLE_V1_END

const imageFailures =
    [];

  for (
    let index = 0;
    index <
    unique.length;
    index += 1
  ) {
    const item =
      unique[
        index
      ];

    const idBase =
      slugify(
        `${item.brandLabel}-${item.model || item.title}`
      );

    item.id =
      `ext-${idBase}-${shortHash(
        item.strongKey
      )}`;

    item.referenceImages =
      await syncReferenceImages(
        item,
        item.id,
        imageFailures
      );

    item.approvedImages =
      await resolveApprovedProductImages(
        item,
        item.id
      );

    process.stdout.write(
      `\rImages: ${index + 1}/${unique.length}   `
    );
  }

  process.stdout.write(
    "\n"
  );
  // DESH_SOLAR_SUVASTIKA_1050_MANUFACTURER_CORRECTION_V1
  // Preserve approved manufacturer image and gallery.
  for (const item of unique) {
    if (item.id !== "ext-su-vastika-su-vastika-1050-pure-sine-wave-ips-ccf2479b") continue;

    item.title = "Su-vastika 1050 Pure Sine Wave UPS / IPS";
    item.model = "1050";
    item.power = "900 VA / 640 W (12V DC)";
  }



  // DESH_SOLAR_SUVASTIKA_MANUAL_IMAGES_V1
  // Keep approved manual images across future catalog syncs.
  const suvastikaManualImages = {
    "ext-su-vastika-su-vastika-falcon-1250va-12v-ups-3389c3b0": "/assets/products/suvastika-falcon-1250.webp",
    "ext-su-vastika-mppt-1500-c3f1bd07": "/assets/products/suvastika-mppt-1500.webp",
    "ext-su-vastika-suvastika-solar-hybrid-pcu-pwm-1100-12v-419a4a4e": "/assets/products/suvastika-pwm-1100.webp",
  };

  for (const item of unique) {
    const image = suvastikaManualImages[item.id];

    if (!image) continue;

    item.approvedImages = {
      ...item.approvedImages,
      main: image,
      gallery: [image],
    };
  }


  // DESH_SOLAR_SMARTEN_NOVA_IMAGE_CORRECTIONS_V1
  // Preserve approved exact-model Smarten NOVA images.
  const smartenNovaApprovedImages = new Map([
    ["ext-smarten-smarten-nova-700va-12v-pure-sine-wave-home-ups-17941fc0", "/assets/products/smarten-smarten-nova-700va-12v-pure-sine-wave-home-ups.jpg"],
    ["ext-smarten-smarten-nova-1250va-12v-pure-sine-wave-home-ups-0be5ad74", "/assets/products/smarten-nova-1250va-approved.webp"],
  ]);

  for (const item of unique) {
    const approved = smartenNovaApprovedImages.get(item.id);

    if (!approved) continue;

    item.approvedImages = {
      ...item.approvedImages,
      main: approved,
      gallery: [approved],
    };
  }


  // DESH_SOLAR_SMARTEN_NOVA_SHARED_1500VA_V1
  // Shared NOVA family image; 1100VA remains independent.
  const smartenNovaShared1500Ids = new Set([
    "ext-smarten-smarten-nova-1050va-12v-pure-sine-wave-home-ups-ec6f0226",
    "ext-smarten-smarten-nova-1250va-12v-pure-sine-wave-home-ups-0be5ad74",
    "ext-smarten-smarten-nova-1500va-sine-wave-ips-cum-ups-20d55d9e",
    "ext-smarten-smarten-nova-700va-12v-pure-sine-wave-home-ups-17941fc0",
  ]);

  for (const item of unique) {
    if (!smartenNovaShared1500Ids.has(item.id)) continue;

    item.approvedImages = {
      ...item.approvedImages,
      main: "/assets/products/smarten-smarten-nova-1500va-sine-wave-ips-cum-ups.webp",
      gallery: ["/assets/products/smarten-smarten-nova-1500va-sine-wave-ips-cum-ups.webp"],
    };
  }


  // DESH_SOLAR_POWMR_SHARED_IMAGE_V1
  // Use one approved representative PowMr image for all PowMr charge controllers below.
  const powmrSharedImageOverrides = new Map([
    ["ext-powmr-powmr-25a-mppt-solar-charge-controller-364f2beb", "/assets/products/powmr-shared-controller.webp"],
    ["ext-powmr-powmr-35a-mppt-solar-charge-controller-757cc02e", "/assets/products/powmr-shared-controller.webp"],
    ["ext-powmr-powmr-40a-mppt-solar-charge-controller-5661d30a", "/assets/products/powmr-shared-controller.webp"],
    ["ext-powmr-powmr-45a-mppt-solar-charge-controller-37286caa", "/assets/products/powmr-shared-controller.webp"],
    ["ext-powmr-powmr-60a-mppt-solar-charge-controller-a2d13624", "/assets/products/powmr-shared-controller.webp"],
  ]);

  for (const item of unique) {
    const approved = powmrSharedImageOverrides.get(item.id);

    if (!approved) continue;

    item.approvedImages = {
      ...item.approvedImages,
      main: approved,
      gallery: [approved],
    };
  }

  // DESH_SOLAR_LUXWATT_APPROVED_IMAGES_V1
  // Apply approved LUXWATT product images.
  const luxwattApprovedImageOverrides = new Map([
    ["ext-luxwatt-lux-12100fp-68a890bd", "/assets/products/luxwatt-lux-12100fp.webp"],
    ["ext-luxwatt-luxwatt-12-8v-200ah-2-56kwh-lithium-battery-f7bbbe67", "/assets/products/luxwatt-lux-12200fp.webp"],
    ["ext-luxwatt-luxwatt-1-2kw-pure-sine-wave-hybrid-solar-inverter-049fbb74", "/assets/products/luxwatt-1-2kw-inverter.webp"],
    ["ext-luxwatt-luxwatt-3-6kw-single-phase-solar-inverter-24v-pure-sine-wave-77a876c7", "/assets/products/luxwatt-3-6kw-inverter.webp"],
  ]);

  for (const item of unique) {
    const approved = luxwattApprovedImageOverrides.get(item.id);

    if (!approved) continue;

    item.approvedImages = {
      ...item.approvedImages,
      main: approved,
      gallery: [approved],
    };
  }

  // DESH_SOLAR_SRNE_HC_APPROVED_IMAGE_V1_START
  // User-approved HC-family representative photograph; individual model image/provenance unverified.
  const srneHcApprovedPhoto = "/assets/products/srne-hc-pwm-family-approved.webp";
  const srneHcApprovedIds = new Set([
    "ext-other-solar-charge-controller-10a-new-pwm-hc-series-5aa0fef8",
    "ext-other-solar-charge-controller-20a-new-pwm-hc-series-de14e6ca",
    "ext-other-solar-charge-controller-30a-new-pwm-hc-series-caf569dc",
    "ext-other-solar-charge-controller-40a-new-pwm-hc-series-6bae293f"
]);
  const srneHcApprovedSeen = new Set();
  for (const item of unique) {
    if (!srneHcApprovedIds.has(item.id)) continue;
    if (srneHcApprovedSeen.has(item.id) || item.brand !== 'srne' || item.brandLabel !== 'SRNE' ||
        item.classification?.category !== 'component' ||
        item.classification?.subcategory !== 'Charge Controller' ||
        item.approvedImages?.main !== '/assets/products/product-placeholder.svg') {
      throw new Error('SRNE HC image source mismatch: ' + item.id);
    }
    srneHcApprovedSeen.add(item.id);
    item.approvedImages = {
      ...item.approvedImages,
      main: srneHcApprovedPhoto,
      gallery: [srneHcApprovedPhoto],
    };
  }
  if (srneHcApprovedSeen.size !== srneHcApprovedIds.size) {
    throw new Error('SRNE HC image integration: expected exactly four models.');
  }
  // DESH_SOLAR_SRNE_HC_APPROVED_IMAGE_V1_END
const generated =
    unique.map(
      productToGeneratedRecord
    );

  // DESH_SOLAR_AIKO_TRINA_PANEL_IMAGE_OVERRIDES_V1_START
  // Approved manufacturer images for three exact AIKO panel models.
  // The Trina 600W listing uses an approved representative Trina manufacturer image
  // because the storefront listing still has model uncertainty. Preserve the current
  // product ID, title, model state, prices, source URLs and all unrelated catalog data.
  const aikoTrinaApprovedPanelImages = new Map([
    ["ext-aiko-aiko-a650-grh66dw-bbe9d9a1", "/assets/products/aiko-a650-grh66dw-official.jpg"],
    ["ext-aiko-aiko-a665-mde72dw-6389d543", "/assets/products/aiko-a665-mde72dw-official.jpg"],
    ["ext-aiko-aiko-a770-grh78dw-5517be66", "/assets/products/aiko-a770-grh78dw-official.jpg"],
    ["ext-trina-trina-vertex-n-bifacial-dual-glass-600w-788d1d58", "/assets/products/trina-vertex-n-600w-representative.png"],
  ]);
  for (const record of generated) {
    const image = aikoTrinaApprovedPanelImages.get(String(record.id));
    if (!image) continue;
    record.image = image;
    record.importedGallery = [image];
  }
  // DESH_SOLAR_AIKO_TRINA_PANEL_IMAGE_OVERRIDES_V1_END
  // DESH_SOLAR_TRINA_575_REPRESENTATIVE_IMAGE_V1_START
  // Approved Trina-manufacturer TSM-DE19R family picture, REPRESENTATIVE ONLY.
  // Supplier-listed 575W Vertex PERC panel has no confirmed manufacturer model/SKU.
  // Do NOT imply that the supplied panel is exactly TSM-DE19R.
  const trina575Representative = generated.filter(p => p.id === "ext-trina-trina-solar-panel-575-watt-best-price-at-22b7b9e8");
  if (trina575Representative.length !== 1 ||
      !/trina/i.test(String(trina575Representative[0].brandLabel || "")) ||
      !/575/.test(String(trina575Representative[0].name || ""))) {
    throw new Error("Trina 575W representative image target mismatch");
  }
  trina575Representative[0].image = "/assets/products/trina-vertex-575w-representative.png";
  trina575Representative[0].importedGallery = ["/assets/products/trina-vertex-575w-representative.png"];
  // DESH_SOLAR_TRINA_575_REPRESENTATIVE_IMAGE_V1_END
  // DESH_SOLAR_LIWATT_APPROVED_IMAGES_V1_START
  // Official LiWATT manufacturer image files: LW12100E, LW12160E, LW12200E.
  // Storefront product IDs, model fields, titles, prices and all other overrides are preserved.
  const liwattApprovedManufacturerImages = new Map([
    ["ext-liwatt-liwatt-lithium-battery-12v-100ah-lithium-8cf8e085", "/assets/products/liwatt-100ah-manufacturer.jpg"],
    ["ext-liwatt-liwatt-lithium-battery-12v-160ah-lithium-52fb48d8", "/assets/products/liwatt-160ah-manufacturer.jpg"],
    ["ext-liwatt-liwatt-lithium-12-8v-200ah-lithium-battery-80318b3d", "/assets/products/liwatt-200ah-manufacturer.jpg"],
  ]);
  for (const [liwattId, liwattImage] of liwattApprovedManufacturerImages) {
    const matches = generated.filter(record => record.id === liwattId);
    if (matches.length !== 1 || !/liwatt/i.test(String(matches[0].brandLabel || ""))) {
      throw new Error(`LiWATT manufacturer image source mismatch: ${liwattId}`);
    }
    matches[0].image = liwattImage;
    matches[0].importedGallery = [liwattImage];
  }
  // DESH_SOLAR_LIWATT_APPROVED_IMAGES_V1_END
  // DESH_SOLAR_HUAWEI_50KTL_M3_IMAGE_V1_START
  // Approved exact-model Huawei SUN2000-50KTL-M3 official manufacturer image.
  // Preserve all product metadata and previous overrides; EVE and KSTAR remain unchanged.
  const huawei50ktlM3Images = generated.filter(record =>
    record.id === "ext-huawei-sun2000-50ktl-m3-782836a4"
  );
  if (huawei50ktlM3Images.length !== 1 ||
      String(huawei50ktlM3Images[0].model || "").toUpperCase() !== "SUN2000-50KTL-M3") {
    throw new Error("Huawei SUN2000-50KTL-M3 manufacturer image source mismatch");
  }
  huawei50ktlM3Images[0].image = "/assets/products/huawei-sun2000-50ktl-m3-manufacturer.png";
  huawei50ktlM3Images[0].importedGallery = ["/assets/products/huawei-sun2000-50ktl-m3-manufacturer.png"];
  // DESH_SOLAR_HUAWEI_50KTL_M3_IMAGE_V1_END




  // DESH_SOLAR_JA_SOLAR_APPROVED_IMAGES_V1_START
  // Approved original JA Solar datasheet family artwork. 540W exact model is not established.
  const jaSolarFamilyImageOverrides = new Map([
    ["ext-ja-solar-ja-solar-540w-mono-solar-panel-best-price-at-e4054e7e", "/assets/products/ja-solar-540w-family.webp"],
    ["ext-ja-solar-ja-solar-deep-blue-4-0-pro-615w-bifacial-solar-panel-0f23c9da", "/assets/products/ja-solar-deep-blue-4-pro-family.webp"],
    ["ext-ja-solar-ja-solar-deep-blue-4-0-pro-620w-bifacial-solar-panel-be1d523c", "/assets/products/ja-solar-deep-blue-4-pro-family.webp"],
  ]);
  const jaSolarImageApplied = new Set();
  for (const record of generated) {
    const approved = jaSolarFamilyImageOverrides.get(String(record.id));
    if (!approved) continue;
    if (jaSolarImageApplied.has(record.id) || !/ja\s*solar/i.test(String(record.brandLabel))) {
      throw new Error('JA Solar image mapping identity mismatch: ' + record.id);
    }
    jaSolarImageApplied.add(record.id);
    record.image = approved;
    record.importedGallery = [approved];
  }
  if (jaSolarImageApplied.size !== jaSolarFamilyImageOverrides.size) {
    throw new Error('JA Solar image mapping: expected exactly 3 products');
  }
  // DESH_SOLAR_JA_SOLAR_APPROVED_IMAGES_V1_END

  // DESH_SOLAR_BLUETTI_IMAGES_V1_START
  // User-approved manufacturer-hosted representative images; AC socket versions vary by region.
  const bluettiApprovedImages = new Map([
    ["ext-bluetti-bluetti-pv200-200w-portable-solar-panel-c86cb313", "/assets/products/bluetti-pv200-official.jpg"],
    ["ext-bluetti-bluetti-premium-80-ac70p-1000w-portable-power-station-a5a39fd4", "/assets/products/bluetti-ac70p-230v-official.png"],
    ["ext-bluetti-bluetti-premium-100-v2-2000w-portable-power-station-48bbc602", "/assets/products/bluetti-premium-100-v2-uk-official.png"],
  ]);
  const bluettiImageSeen = new Set();
  for (const record of generated) {
    const approved = bluettiApprovedImages.get(String(record.id));
    if (!approved) continue;
    if (bluettiImageSeen.has(record.id) || !/bluetti/i.test(String(record.brandLabel || "")) ||
        record.image !== "/assets/products/product-placeholder.svg") {
      throw new Error("BLUETTI image override source mismatch: " + record.id);
    }
    record.image = approved;
    record.importedGallery = [approved];
    bluettiImageSeen.add(record.id);
  }
  if (bluettiImageSeen.size !== bluettiApprovedImages.size) {
    throw new Error("BLUETTI image override: expected exactly three products");
  }
  // DESH_SOLAR_BLUETTI_IMAGES_V1_END

  // DESH_SOLAR_AE_SOLAR_MANUFACTURER_IMAGES_V1_START
  // User-approved product illustrations extracted from official AE Solar manufacturer datasheets.
  const aeSolarApprovedImages = new Map([
    ["ext-ae-solar-md-144-056e91ca", "/assets/products/ae-solar-md-144-550w-manufacturer.png"],
    ["ext-ae-solar-me-120bs-8686b853", "/assets/products/ae-solar-me-120bs-580w-manufacturer.png"],
  ]);
  const aeSolarImageSeen = new Set();
  for (const record of generated) {
    const approved = aeSolarApprovedImages.get(String(record.id));
    if (!approved) continue;
    if (aeSolarImageSeen.has(record.id) || !/ae[ -]?solar/i.test(String(record.brandLabel || "")) ||
        record.image !== "/assets/products/product-placeholder.svg") {
      throw new Error("AE SOLAR image override source mismatch: " + record.id);
    }
    const expectedModel = String(record.id) === 'ext-ae-solar-md-144-056e91ca' ? 'MD-144' : 'ME-120BS';
    if (String(record.model || '').toLowerCase() !== expectedModel.toLowerCase()) {
      throw new Error('AE SOLAR model mismatch: ' + record.id);
    }
    record.image = approved;
    record.importedGallery = [approved];
    aeSolarImageSeen.add(record.id);
  }
  if (aeSolarImageSeen.size !== aeSolarApprovedImages.size) {
    throw new Error("AE SOLAR image override: expected exactly two products");
  }
  // DESH_SOLAR_AE_SOLAR_MANUFACTURER_IMAGES_V1_END

  // DESH_SOLAR_DJDC_IMAGE_OVERRIDES_V1_START
  // DJDC: four reviewed, Dongjin-hosted photographs. Existing 12V 100Ah remains unchanged.
  const djdcImageOverrides = new Map([
    ["ext-djdc-djdc-24v-100ah-lithium-battery-2-56kwh-wall-mounted-high-capacity-solar-energy-storage-7f7d4a43", "/assets/products/djdc-24v100ah-wall-mounted.webp"],
    ["ext-djdc-djdc-48v100ah-wall-mounted-lithium-battery-83ade922", "/assets/products/djdc-48v100ah-wall-mounted.webp"],
    ["ext-djdc-djdc-48v200ah-wall-mounted-lithium-battery-7ee3a4c1", "/assets/products/djdc-48v200ah-wall-mounted.webp"],
    ["ext-djdc-djdc-24v100ah-ips-lithium-battery-cbf1200f", "/assets/products/djdc-24v100ah-ips.webp"],
  ]);
  for (const record of generated) {
    const image = djdcImageOverrides.get(String(record.id));
    if (!image) continue;
    record.image = image;
    record.importedGallery = [image];
  }
  // DESH_SOLAR_DJDC_IMAGE_OVERRIDES_V1_END

  // DESH_SOLAR_EXIDE_IMAGE_OVERRIDES_V1_START
  // Approved representative images. Three home inverters share the GQP family image.
  const exideApprovedImageOverrides = new Map([
    ["ext-exide-exide-1125va-pure-sine-wave-inverter-5722f72d", "/assets/products/exide-gqp-shared.webp"],
    ["ext-exide-exide-1450va-12v-inverter-best-price-in-bd-abbb8cf7", "/assets/products/exide-gqp-shared.webp"],
    ["ext-exide-exide-700va-pure-sine-wave-inverter-a637a585", "/assets/products/exide-gqp-shared.webp"],
    ["ext-exide-exide-hybrid-ups-2200-24v-308f6db7", "/assets/products/exide-solar-hybrid-2200.webp"],
    ["ext-exide-exide-solar-hybrid-inverter-1100va-best-price-0792f06a", "/assets/products/exide-solar-hybrid-1100.webp"],
  ]);
  for (const record of generated) {
    const image = exideApprovedImageOverrides.get(String(record.id));
    if (!image) continue;
    record.image = image;
    record.importedGallery = [image];
  }
  // DESH_SOLAR_EXIDE_IMAGE_OVERRIDES_V1_END


  // DESH_SOLAR_SRNE_APPROVED_IMAGE_V1: user-approved SRNE representative images.
  const srneApprovedImages = new Map([
    ["ext-srne-srne-60a-mppt-solar-charge-controller-12v-24v-auto-cfebc9b6", "/assets/products/srne-shiner-shared.webp"],
    ["ext-srne-srne-shiner-12v-24v-20a-mppt-solar-charge-controller-d33e1c2e", "/assets/products/srne-shiner-shared.webp"],
    ["ext-srne-srne-shiner-12v-24v-30a-mppt-solar-charge-controller-cfca2db0", "/assets/products/srne-shiner-shared.webp"],
    ["ext-srne-srne-shiner-12v-24v-40a-mppt-solar-charge-controller-d9d52433", "/assets/products/srne-shiner-shared.webp"],
    ["ext-srne-hf2430s80-h-9d6e22f9", "/assets/products/srne-hf2430s80-h.webp"],
  ]);
  for (const record of generated) {
    const approvedImage = srneApprovedImages.get(record.id);
    if (!approvedImage) continue;
    record.image = approvedImage;
    record.importedGallery = [approvedImage];
  }


  // DESH_SOLAR_SUKAM_SUNON_VESTWOODS_IMAGES_V1_START
  // Approved manufacturer-origin product images. SUNON and Vestwoods use shared FAMILY illustrations.
  // Preserve the current product IDs, model uncertainty, prices, titles and all older overrides.
  const approvedFiveManufacturerImages = new Map([
    ["ext-sukam-sukam-falcon-1050-pure-sine-wave-ips-ab1fade4", "/assets/products/sukam-falcon-plus-1050-manufacturer.jpg"],
    ["ext-sunon-sunon-pro-3-5kw-off-grid-solar-inverter-price-in-bangladesh-c4c28c9b", "/assets/products/sako-sunon-pro-family-manufacturer.jpg"],
    ["ext-sunon-sunon-pro-5-5kw-off-grid-solar-inverter-price-in-bangladesh-d8d01139", "/assets/products/sako-sunon-pro-family-manufacturer.jpg"],
    ["ext-vestwood-vestwood-power-1000w-2kwh-portable-power-station-78d8e042", "/assets/products/vestwoods-rescube-family-manufacturer.svg"],
    ["ext-vestwood-vestwood-rescube-500w-1kwh-portable-power-station-a5be4146", "/assets/products/vestwoods-rescube-family-manufacturer.svg"],
  ]);
  for (const approvedFiveRecord of generated) {
    const approvedFiveImage = approvedFiveManufacturerImages.get(String(approvedFiveRecord.id));
    if (!approvedFiveImage) continue;
    approvedFiveRecord.image = approvedFiveImage;
    approvedFiveRecord.importedGallery = [approvedFiveImage];
  }
  // DESH_SOLAR_SUKAM_SUNON_VESTWOODS_IMAGES_V1_END

  // DESH_SOLAR_SECURE_LESSO_REVIEWED_IMAGES_V2_START
  // User-reviewed Secure/LESSO images; manufacturer file provenance still unverified.
  // LESSO is family-representative artwork. Preserve all catalog identities, specs and prior overrides.
  const reviewedSecureLessoV2Images = new Map([
    ["ext-secure-secure-3-phase-net-meter-saral-305-3e3a8edf", "/assets/products/secure-saral-305-reviewed.webp"],
    ["ext-secure-secure-saral-single-phase-net-meter-6264e092", "/assets/products/secure-saral-single-phase-reviewed.webp"],
    ["ext-lesso-lesso-595w-n-type-bifacial-solar-panel-f601456c", "/assets/products/lesso-595w-bifacial-reviewed.webp"],
  ]);
  for (const secureLessoV2Record of generated) {
    const reviewedImage = reviewedSecureLessoV2Images.get(String(secureLessoV2Record.id));
    if (!reviewedImage) continue;
    secureLessoV2Record.image = reviewedImage;
    secureLessoV2Record.importedGallery = [reviewedImage];
  }
  // DESH_SOLAR_SECURE_LESSO_REVIEWED_IMAGES_V2_END

  // DESH_SOLAR_V3_EVE_SOSEN_REVIEWED_IMAGES_START
  // User-selected V3 visuals; provenance unverified. EVE is product promotional artwork; SOSEN is family-representative.
  const v3EveSosenImageOverrides = new Map([
    ["ext-eve-eve-102ah-m6-lf100la-new-a-grade-lithium-iron-phosphate-lithium-rechargeable-battery-3-2v-a09811bc", "/assets/products/eve-lf100la-reviewed.jpg"],
    ["ext-sosen-sosen-5-5kw-48v-solar-off-grid-hybrid-inverter-19a5d780", "/assets/products/sosen-ssa-hl5k5-family-reviewed.webp"],
  ]);
  for (const v3ImageRecord of generated) {
    const v3ImagePath = v3EveSosenImageOverrides.get(String(v3ImageRecord.id));
    if (!v3ImagePath) continue;
    v3ImageRecord.image = v3ImagePath;
    v3ImageRecord.importedGallery = [v3ImagePath];
  }
  // DESH_SOLAR_V3_EVE_SOSEN_REVIEWED_IMAGES_END

  // DESH_SOLAR_V4_SAKO_LI_MAX_IMAGES_START
  // SAKO-domain Li-MAX exact model manufacturer photos, SHA256 verified and manually reviewed.
  const v4SakoLiMaxImageOverrides = new Map([
    ["ext-li-max-li-max-12-8v-100ah-lifepo-lithium-battery-battery-a4235eb1", "/assets/products/sako-li-max-12-8v-100ah-manufacturer.jpg"],
    ["ext-li-max-li-max-25-6v-100ah-lifepo-lithium-battery-2af9a0b8", "/assets/products/sako-li-max-25-6v-100ah-manufacturer.jpg"],
  ]);
  for (const v4ImageRecord of generated) {
    const v4ImagePath = v4SakoLiMaxImageOverrides.get(String(v4ImageRecord.id));
    if (!v4ImagePath) continue;
    v4ImageRecord.image = v4ImagePath;
    v4ImageRecord.importedGallery = [v4ImagePath];
  }
  // DESH_SOLAR_V4_SAKO_LI_MAX_IMAGES_END

  // DESH_SOLAR_V5_UTL_GAMMA_1KVA12V_IMAGE_START
  // UTL manufacturer product image: Gamma Plus MPPT 1 kVA / 12 V.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const utlGammaV5ApprovedImage = "/assets/products/utl-gamma-plus-1000va-12v-manufacturer.png";
  for (const utlGammaV5Record of generated) {
    if (String(utlGammaV5Record.id) !== "ext-utl-utl-gamma-mppt-solar-inverter-8a0c4200") continue;
    utlGammaV5Record.image = utlGammaV5ApprovedImage;
    utlGammaV5Record.importedGallery = [utlGammaV5ApprovedImage];
  }
  // DESH_SOLAR_V5_UTL_GAMMA_1KVA12V_IMAGE_END

  // DESH_SOLAR_V6_SAIF_STB200_IMAGE_START
  // SAIF manufacturer product image: STB 200 Tall Tubular Battery / 12 V 200 Ah.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const saifStbV6ApprovedImage = "/assets/products/saif-stb200-manufacturer.png";
  for (const saifStbV6Record of generated) {
    if (String(saifStbV6Record.id) !== "ext-saif-power-saif-power-stb-200-tall-tubular-12v-battery-29ebda50") continue;
    saifStbV6Record.image = saifStbV6ApprovedImage;
    saifStbV6Record.importedGallery = [saifStbV6ApprovedImage];
  }
  // DESH_SOLAR_V6_SAIF_STB200_IMAGE_END

  // DESH_SOLAR_V7_IFADA_30W_SMD_IMAGE_START
  // IFADA Electronics official product image: Solar Street Light 30W SMD DC.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const ifadaV7ApprovedImage = "/assets/products/ifada-30w-smd-manufacturer.webp";
  for (const ifadaV7Record of generated) {
    if (String(ifadaV7Record.id) !== "ext-ifada-solar-street-light-30w-smd-dc-b0dbda2e") continue;
    ifadaV7Record.image = ifadaV7ApprovedImage;
    ifadaV7Record.importedGallery = [ifadaV7ApprovedImage];
  }
  // DESH_SOLAR_V7_IFADA_30W_SMD_IMAGE_END

  // DESH_SOLAR_V8_LEADER_4MM_FAMILY_IMAGE_START
  // LEADER manufacturer family-representative 4mm2 solar cable photograph; not an exact red-and-black retail pair.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const leaderV8ApprovedImage = "/assets/products/leader-4mm-manufacturer-family.webp";
  for (const leaderV8Record of generated) {
    if (String(leaderV8Record.id) !== "ext-leader-imported-4rm-4mm-uv-resistance-tinned-pure-copper-pv-cable-red-black-pair-689b0b89") continue;
    leaderV8Record.image = leaderV8ApprovedImage;
    leaderV8Record.importedGallery = [leaderV8ApprovedImage];
  }
  // DESH_SOLAR_V8_LEADER_4MM_FAMILY_IMAGE_END

  // DESH_SOLAR_V9_LEADER_6MM_FAMILY_IMAGE_START
  // LEADER 6mm² cable family photo only. Retailer offers LEADER or TKG; do not claim photo represents a TKG variant.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const leaderV9ApprovedImage = "/assets/products/leader-6mm-manufacturer-family.webp";
  for (const leaderV9Record of generated) {
    if (String(leaderV9Record.id) !== "ext-leader-imported-6rm-6mm-uv-resistance-tinned-pure-copper-pv-cable-red-black-pair-818451ac") continue;
    leaderV9Record.image = leaderV9ApprovedImage;
    leaderV9Record.importedGallery = [leaderV9ApprovedImage];
  }
  // DESH_SOLAR_V9_LEADER_6MM_FAMILY_IMAGE_END

  // DESH_SOLAR_V11_SUKAM_FALCON_ECO_1000VA_FAMILY_IMAGE_START
  // Manufacturer-authored Su-Kam 2017 catalog, PDF page 18 (printed p15), embedded image xref 543.
  // ONE shared Falcon ECO 750/12V and 1000/12V family photograph; not a capacity-specific label.
  // Source catalog SHA256: 51f5bbfb96abcc953bb3c67c15d794aa0d1b349afc655878ac99600b41ce7f32. Do not substitute Falcon+ or Falcon HBU.
  const sukamV11Image = "/assets/products/sukam-falcon-eco-1000va-manufacturer-family.png";
  const sukamV11Targets = generated.filter(record => record.id === "ext-sukam-sukam-falcon-eco-1000va-sine-wave-inverter-916e101c");
  if (sukamV11Targets.length !== 1 || !/falcon\s*eco/i.test(String(sukamV11Targets[0].name)) ||
      !/sukam/i.test(String(sukamV11Targets[0].brandLabel)) ||
      sukamV11Targets[0].image !== "/assets/products/product-placeholder.svg") {
    throw new Error("V11 Su-Kam Falcon ECO image target mismatch");
  }
  sukamV11Targets[0].image = sukamV11Image;
  sukamV11Targets[0].importedGallery = [sukamV11Image];
  // DESH_SOLAR_V11_SUKAM_FALCON_ECO_1000VA_FAMILY_IMAGE_END
  // DESH_SOLAR_V12_JK_BMS_100A_1A_FAMILY_IMAGE_START
  // Manufacturer JKBMS JK-B1A8S10P image as FAMILY representative only; exact seller SKU unknown.
  // Preserve all product IDs, metadata, source URLs, prices and earlier image overrides.
  const jkV12ApprovedImage = "/assets/products/jkbms-100a-1a-manufacturer-family.webp";
  for (const jkV12Record of generated) {
    if (String(jkV12Record.id) !== "ext-jk-original-jk-bms-4s-to-8-s-100a-for-lithium-li-ion-lipo-battery-charger-built-in-1a-active-bal-92aa8bc9") continue;
    jkV12Record.image = jkV12ApprovedImage;
    jkV12Record.importedGallery = [jkV12ApprovedImage];
  }
  // DESH_SOLAR_V12_JK_BMS_100A_1A_FAMILY_IMAGE_END
  // DESH_SOLAR_V13_DYE_314AH_FAMILY_IMAGE_START
  // Manufacturer-origin DYE 16kWh family promotional image.
  // Visually approved for the 314Ah listing; exact casing/model remains unverified.
  // Preserve product identity, prices, metadata and earlier image overrides.
  const dyeV13Image = "/assets/products/dye-artisans-314ah-51-2v-16kwh-official-v13.jpg";
  let dyeV13Matches = 0;
  for (const dyeV13Record of generated) {
    if (String(dyeV13Record.id) !== "ext-dye-artisans-dye-artisans-314ah-51-2v-lifep04-battery-grade-a-new-cells-ab9cd6c2") continue;
    dyeV13Matches++;
    dyeV13Record.image = dyeV13Image;
    dyeV13Record.importedGallery = [dyeV13Image];
  }
  if (dyeV13Matches !== 1) {
    throw new Error(
      `V13 DYE mapping expected 1 product; found ${dyeV13Matches}`
    );
  }
  // DESH_SOLAR_V13_DYE_314AH_FAMILY_IMAGE_END
  // DESH_SOLAR_V13_EASTERN_120AH_CATEGORY_FIX_START
  // Correct the Eastern 120Ah battery's source-category misclassification.
  // Preserve images, prices, IDs, and all other product fields.
  let easternV13Matches = 0;
  for (const easternV13Record of generated) {
    if (String(easternV13Record.id) !== "ext-eastern-eastern-tubular-120ah-battery-7565d01b") continue;
    easternV13Matches++;
    easternV13Record.category = "battery";
    easternV13Record.categoryLabel = "Battery";
    easternV13Record.subcategory = "Tubular Battery";
  }
  if (easternV13Matches !== 1) {
    throw new Error("Eastern 120Ah category mapping expected exactly one product");
  }
  // DESH_SOLAR_V13_EASTERN_120AH_CATEGORY_FIX_END
  // DESH_SOLAR_V14_CATALOG_QA_START
  // V14 exact-ID customer-facing catalog corrections; no images or prices changed.
  const v14QualityFixes = new Map([
    ["ext-kstar-kstar-ups-battery-12-volt-7-5-amp-best-price-f70d5f0f", {"brand":"KSTAR","update":{"category":"battery","categoryLabel":"Battery","subcategory":"UPS Battery","role":"Storage","search":"kstar ups battery 12 volt 7 5 amp kstar battery ups battery see exact model specification","bestFor":["UPS Battery","Energy Storage","Backup"]}}],
    ["ext-other-mono-solar-panel-150w-12v-high-efficiency-best-p-e6ddb6af", {"brand":"Other","update":{"name":"Mono Solar Panel 150W 12V High Efficiency","search":"mono solar panel 150w 12v high efficiency other solar panel solar panel 150w 12v"}}],
    ["ext-other-safty-protection-device-combo-package-9c2d4291", {"brand":"Other","update":{"name":"Safety Protection Device Combo Package","search":"safety protection device combo package other complete system solar package see exact model specification"}}],
  ]);
  const v14Applied = new Set();
  for (const record of generated) {
    const fix = v14QualityFixes.get(String(record.id));
    if (!fix) continue;
    if (v14Applied.has(record.id) || String(record.brandLabel) !== fix.brand) {
      throw new Error("V14 catalog quality identity mismatch: " + record.id);
    }
    v14Applied.add(record.id);
    Object.assign(record, fix.update);
  }
  if (v14Applied.size !== v14QualityFixes.size) {
    throw new Error("V14 catalog quality expected exactly three products");
  }
  // DESH_SOLAR_V14_CATALOG_QA_END

  // DESH_SOLAR_V14_11_PACKAGE_ILLUSTRATIONS_START
  // Desh Solar original ILLUSTRATIVE package graphics, NOT manufacturer photos.
  // Verify package composition before sale; images depict generic concepts only.
  const deshV14PackageImages = new Map([
    ["ext-other-1500w-full-solar-combo-hybrid-off-grid-package-c11022a4", "/assets/products/desh-solar-package-01.webp"],
    ["ext-other-1500w-solar-system-with-lithium-battery-b7e6bd52", "/assets/products/desh-solar-package-02.webp"],
    ["ext-other-3000w-full-solar-combo-hybrid-off-grid-package-65bd110a", "/assets/products/desh-solar-package-03.webp"],
    ["ext-other-4-fan-5-light-router-onu-lithium-ips-combo-package-40052a2b", "/assets/products/desh-solar-package-04.webp"],
    ["ext-other-4-fan-5-light-home-ips-combo-package-f303645a", "/assets/products/desh-solar-package-05.webp"],
    ["ext-other-4-fan-5-light-ips-combo-package-with-tall-tubular-battery-a5f286fb", "/assets/products/desh-solar-package-06.webp"],
    ["ext-other-4-fan-5-light-lithium-ips-combo-package-2bef3b7b", "/assets/products/desh-solar-package-07.webp"],
    ["ext-other-4-fan-5-light-home-ips-combo-package-price-d36e21ed", "/assets/products/desh-solar-package-08.webp"],
    ["ext-other-5-fan-5-light-1-tv-lithium-ips-combo-package-8d2bcfc8", "/assets/products/desh-solar-package-09.webp"],
    ["ext-other-7-fan-10-light-lithium-ips-combo-package-38010310", "/assets/products/desh-solar-package-10.webp"],
    ["ext-other-safty-protection-device-combo-package-9c2d4291", "/assets/products/desh-solar-package-11.webp"],
  ]);
  const deshV14PackageSeen = new Set();
  for (const record of generated) {
    const image = deshV14PackageImages.get(String(record.id));
    if (!image) continue;
    if (deshV14PackageSeen.has(record.id) || record.brandLabel !== "Other" || record.category !== "system") {
      throw new Error("V14 package identity mismatch: " + record.id);
    }
    deshV14PackageSeen.add(record.id);
    record.image = image;
    record.importedGallery = [image];
  }
  if (deshV14PackageSeen.size !== deshV14PackageImages.size) {
    throw new Error("V14 package graphics mapping requires exactly 11 records");
  }
  // DESH_SOLAR_V14_11_PACKAGE_ILLUSTRATIONS_END

  // DESH_SOLAR_V14_25_GENERIC_ILLUSTRATIONS_START
  // Original illustrated category diagrams. NOT manufacturer or exact product photos.
  // Product identities and specs are unchanged; verify product details before purchase.
  const deshV14GenericImageMap = new Map([
    ["ext-other-lithium-battery-51-2v100ah-lithium-b8531429", ["/assets/products/desh-solar-generic-01.webp", "battery"]],
    ["ext-other-2-in-1-mc4-connector-615671b2", ["/assets/products/desh-solar-generic-02.webp", "component"]],
    ["ext-other-2-in-1-t-type-mc4-connector-0e30bc66", ["/assets/products/desh-solar-generic-03.webp", "component"]],
    ["ext-other-3-in-1-mc4-connector-c3716fa8", ["/assets/products/desh-solar-generic-04.webp", "component"]],
    ["ext-other-3-in-1-t-type-mc4-connector-28304796", ["/assets/products/desh-solar-generic-05.webp", "component"]],
    ["ext-other-4-in-1-mc4-connector-7e13c0d4", ["/assets/products/desh-solar-generic-06.webp", "component"]],
    ["ext-other-4-in-1-t-type-mc4-connector-787da78c", ["/assets/products/desh-solar-generic-07.webp", "component"]],
    ["ext-other-6-mm-ultraviolet-uv-protection-solar-dc-cable-per-meter-fea9a08a", ["/assets/products/desh-solar-generic-08.webp", "component"]],
    ["ext-other-8mm-magnetic-nut-screw-bit-driver-socket-for-drill-machine-heavy-duty-tool-4a2e28b9", ["/assets/products/desh-solar-generic-09.webp", "component"]],
    ["ext-other-dc-circuit-breaker-63ah-c7a43c18", ["/assets/products/desh-solar-generic-10.webp", "component"]],
    ["ext-other-dc-surge-protection-device-727a5ded", ["/assets/products/desh-solar-generic-11.webp", "component"]],
    ["ext-other-dual-power-automatic-transfer-switch-2p-63a-single-phase-9941d764", ["/assets/products/desh-solar-generic-12.webp", "component"]],
    ["ext-other-electric-cable-casing-tray-2-x-1-pvc-da9a1209", ["/assets/products/desh-solar-generic-13.webp", "component"]],
    ["ext-other-heavy-duty-16-rm-16mm-pure-copper-dc-flexible-battery-cable-red-black-pair-429ca577", ["/assets/products/desh-solar-generic-14.webp", "component"]],
    ["ext-other-heavy-duty-25-rm-25mm-pure-copper-dc-flexible-battery-cable-red-black-pair-5598e1e1", ["/assets/products/desh-solar-generic-15.webp", "component"]],
    ["ext-other-heavy-duty-35-rm-35mm-pure-copper-dc-flexible-battery-cable-red-black-pair-9f61f2ec", ["/assets/products/desh-solar-generic-16.webp", "component"]],
    ["ext-other-heavy-duty-corrosion-resistant-pure-copper-lightning-arrester-9eed18e2", ["/assets/products/desh-solar-generic-17.webp", "component"]],
    ["ext-other-single-mc4-connector-2d31e11b", ["/assets/products/desh-solar-generic-18.webp", "component"]],
    ["ext-other-solar-panel-mounting-kit-with-self-drilling-roofing-screws-aluminum-98214768", ["/assets/products/desh-solar-generic-19.webp", "component"]],
    ["ext-other-solar-roof-mounting-l-foot-clamp-18c66347", ["/assets/products/desh-solar-generic-20.webp", "component"]],
    ["ext-other-solar-street-light-30-watt-with-battery-best-4b8a7ca4", ["/assets/products/desh-solar-generic-21.webp", "component"]],
    ["ext-other-wifi-voltage-protection-current-protection-cec255b4", ["/assets/products/desh-solar-generic-22.webp", "component"]],
    ["ext-other-xt60i-to-mc4-12awg-heavy-duty-power-cable-c2aab860", ["/assets/products/desh-solar-generic-23.webp", "component"]],
    ["ext-other-100-watt-12-volt-monocrystalline-solar-panel-3ce42e7f", ["/assets/products/desh-solar-generic-24.webp", "panel"]],
    ["ext-other-mono-solar-panel-150w-12v-high-efficiency-best-p-e6ddb6af", ["/assets/products/desh-solar-generic-25.webp", "panel"]],
  ]);
  const deshV14GenericSeen = new Set();
  for (const record of generated) {
    const item = deshV14GenericImageMap.get(String(record.id));
    if (!item) continue;
    if (deshV14GenericSeen.has(record.id) || record.brandLabel !== "Other" || record.category !== item[1]) {
      throw new Error("V14 generic illustration identity mismatch: " + record.id);
    }
    deshV14GenericSeen.add(record.id);
    record.image = item[0];
    record.importedGallery = [item[0]];
  }
  if (deshV14GenericSeen.size !== deshV14GenericImageMap.size) {
    throw new Error("V14 generic illustration mapping requires exactly 25 records");
  }
  // DESH_SOLAR_V14_25_GENERIC_ILLUSTRATIONS_END

  // DESH_SOLAR_V15_BRANDED_AI_CONCEPTS_START
  // THESE ARE AI-GENERATED CONCEPTS, NOT MANUFACTURER PHOTOGRAPHS.
  // Keep visible storefront disclaimers in cards and product details.
  const deshV15ConceptMap = new Map([
    [
      "ext-dye-artisans-dye-artisans-100ah-24v-lithium-battery-e51bf408",
      "/assets/products/desh-solar-brand-concept-01.webp"
    ],
    [
      "ext-dye-artisans-dye-artisans-48v-100ah-lithium-battery-70f98298",
      "/assets/products/desh-solar-brand-concept-02.webp"
    ],
    [
      "ext-eastern-eastern-e-max-6ett-230t-tubular-battery-4a6e322e",
      "/assets/products/desh-solar-brand-concept-03.webp"
    ],
    [
      "ext-eastern-eastern-tubular-200ah-battery-best-price-at-d98d6775",
      "/assets/products/desh-solar-brand-concept-04.webp"
    ],
    [
      "ext-eastern-eastern-tubular-120ah-battery-7565d01b",
      "/assets/products/desh-solar-brand-concept-05.webp"
    ],
    [
      "ext-rahimafrooz-rahimafrooz-200ah-tall-tubular-battery-3346868c",
      "/assets/products/desh-solar-brand-concept-06.webp"
    ],
    [
      "ext-rimso-rimso-150ah-tubular-battery-ad2b2c50",
      "/assets/products/desh-solar-brand-concept-07.webp"
    ],
    [
      "ext-rimso-rimso-200ah-tubular-battery-best-price-at-bce980b7",
      "/assets/products/desh-solar-brand-concept-08.webp"
    ],
    [
      "ext-suntec-suntec-newgen-2kva-1600w-12v-off-grid-hybrid-inverter-499cffce",
      "/assets/products/desh-solar-brand-concept-09.webp"
    ],
    [
      "ext-suntec-suntec-newgen-4kva-3200w-24v-off-grid-hybrid-inverter-8f38c36a",
      "/assets/products/desh-solar-brand-concept-10.webp"
    ]
  ]);
  const deshV15Seen = new Set();
  for (const record of generated) {
    const image = deshV15ConceptMap.get(String(record.id));
    if (!image) continue;
    if (deshV15Seen.has(record.id) || !/product-placeholder\.svg/.test(record.image || '')) {
      throw new Error('V15 concept identity/placeholder mismatch: ' + record.id);
    }
    deshV15Seen.add(record.id);
    record.image = image;
    record.importedGallery = [image];
  }
  if (deshV15Seen.size !== 10) throw new Error('V15 expects exactly 10 concept mappings');
  // DESH_SOLAR_V15_BRANDED_AI_CONCEPTS_END

  // DESH_SOLAR_V15_FINAL3_AI_CONCEPTS_START
  // AI-generated concepts, not manufacturer photos; storefront disclosures remain required.
  const deshV15Final3 = new Map([
    ["ext-kstar-kstar-online-ups-best-price-in-bd-2cda779e", ["/assets/products/desh-solar-brand-concept-11.webp", "KSTAR", "KSTAR Online UPS", "ips"]],
    ["ext-kstar-kstar-ups-battery-12-volt-7-5-amp-best-price-f70d5f0f", ["/assets/products/desh-solar-brand-concept-12.webp", "KSTAR", "Kstar UPS Battery 12 Volt 7.5 Amp", "battery"]],
    ["ext-true-power-true-power-1200va-12v-ups-best-price-in-bd-be4a52a8", ["/assets/products/desh-solar-brand-concept-13.webp", "True Power", "True Power 1200VA/12V UPS", "ips"]],
  ]);
  const deshV15FinalSeen = new Set();
  for (const record of generated) {
    const entry = deshV15Final3.get(String(record.id));
    if (!entry) continue;
    if (deshV15FinalSeen.has(record.id) || record.brandLabel !== entry[1] || record.name !== entry[2] || record.category !== entry[3] || !/product-placeholder\.svg/.test(record.image || "")) {
      throw new Error("V15 final3 record identity/placeholder mismatch: " + record.id);
    }
    deshV15FinalSeen.add(record.id);
    record.image = entry[0];
    record.importedGallery = [entry[0]];
  }
  if (deshV15FinalSeen.size !== 3) throw new Error("V15 final3 expects 3 exact records");
  // DESH_SOLAR_V15_FINAL3_AI_CONCEPTS_END


  // DESH_SOLAR_V16_RESEARCHED_MARKET_PRICE_OVERRIDES_START
  // Dated third-party market-price references (NOT verified Desh Solar sell prices).
  // Recheck prices and stock before accepting customer orders.
  // Values override ONLY products whose source pages supplied no numeric price.
  const deshV16MarketPrices = new Map([
    ["ext-dye-artisans-dye-artisans-314ah-51-2v-lifep04-battery-grade-a-new-cells-ab9cd6c2", {"price":255000,"url":"https://www.zenerbd.com/batteries/dye-artisans-51-2v-314ah-16kwh-lifepo4-battery","checkedAt":"2026-12-08"}],
    ["ext-goodwe-45-60v-fa1c56b3", {"price":360000,"url":"https://bdshop.com/products?page=169","checkedAt":"2026-12-08"}],
    ["ext-growatt-5l-a1-e918a69e", {"price":125000,"url":"https://www.startech.com.bd/growatt-hope-55l-a1-55kwh-solar-battery","checkedAt":"2026-12-08"}],
    ["ext-sako-sk-25-6v100ah-8a223d4d", {"price":56900,"url":"https://www.bdshop.com/product/sako-li-sun-256v-100ah-lithium-battery","checkedAt":"2026-12-08"}],
    ["ext-powmr-powmr-40a-mppt-solar-charge-controller-5661d30a", {"price":6800,"url":"https://www.muthobd.com/product/pow-mr-40-a-mppt-solar-charge-controller-for-12-v-24-v-battery-systems","checkedAt":"2026-12-08"}],
    ["ext-crown-micro-vmgi-10kw-e2fa70eb", {"price":112000,"url":"https://solarsystembd.com/product/crown-microvoltmore-10kw-on-grid-three-phase/","checkedAt":"2026-12-08"}],
    ["ext-goodwe-gw8000-es-c10-a682bcf0", {"price":150000,"url":"https://solar24.bd/en/inverters/goodwe-gw8000-es-c10-8-kw-hybrid-on-grid-inverter","checkedAt":"2026-12-08"}],
    ["ext-solis-s6-eh1p3k-l-plus-45026d31", {"price":95000,"url":"https://www.shamimtraders.net/products/solis-3kw-hybrid","checkedAt":"2026-12-08"}],
    ["ext-growatt-growatt-spe-12000-es-solar-inverter-for-hybrid-official-228afdd2", {"price":110000,"url":"https://gptechbd.com/product/growatt-12000w-single-phase-hybrid-solar-inverter/","checkedAt":"2026-12-08"}],
    ["ext-growatt-15k-hu-719f05e1", {"price":250000,"url":"https://ipsbari.com/product/growatt-wit-15k-hu-15kw-48v-three-phase-hybrid-inverter/","checkedAt":"2026-12-08"}],
    ["ext-huawei-sun2000-50ktl-m3-782836a4", {"price":685000,"url":"https://gptechbd.com/product/huawei-50kw-three-phase-on-grid-solar-inverter/","checkedAt":"2026-12-08"}],
    ["ext-ja-solar-ja-solar-deep-blue-4-0-pro-620w-bifacial-solar-panel-be1d523c", {"price":13020,"url":"https://www.bptlbd.com/product-details.php?slug=ja-solar-deep-blue-4-0-pro-620w-bifacial-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr4-60hpb-350m-be1bccac", {"price":5950,"url":"https://www.bptlbd.com/product-details.php?slug=longi-lr4-60hpb-350m-350w-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr4-60hpb-355m-e2c9af93", {"price":6035,"url":"https://bptlbd.com/product-details.php?slug=longi-lr4-60hpb-355m-355w-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr4-72hbd-445m-d4385b5d", {"price":7342,"url":"https://www.bptlbd.com/product-details.php?slug=longi-lr4-72hbd-445m-445w-bifacial-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr5-54hth-430m-4d91b986", {"price":7310,"url":"https://www.bptlbd.com/product-details.php?slug=longi-lr5-54hth-430m-430w-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr5-72hbd-545m-f1b9492d", {"price":9265,"url":"https://bptlbd.com/product-details.php?slug=longi-lr5-72hbd-545m-545w-bifacial-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-longi-lr8-66hgd-610m-e14b50e9", {"price":13730,"url":"https://bptlbd.com/product-details.php?slug=longi-lr8-66hgd-610m-610w-bifacial-half-cut-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-rec-rec-alpha-pro-m-600w-heterojunction-mono-solar-panel-ee169e55", {"price":14700,"url":"https://www.bptlbd.com/product-details.php?slug=rec-alpha-pro-m-600w-heterojunction-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-rec-rec-alpha-pro-m-610w-heterojunction-mono-solar-panel-3a116381", {"price":14945,"url":"https://www.bptlbd.com/product-details.php?slug=rec-alpha-pro-m-610w-heterojunction-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-rec-rec-alpha-pure-r-410w-heterojunction-mono-solar-panel-21e34301", {"price":10045,"url":"https://www.bptlbd.com/product-details.php?slug=rec-alpha-pure-r-410w-heterojunction-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-rec-rec-twinpeak-4-series-375w-half-cut-mono-solar-panel-dc467f96", {"price":9200,"url":"https://solar24.bd/en/solar-panels/rec","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-100w-germany-cell-12v-mono-solar-panel-a8635f06", {"price":2500,"url":"https://www.muthobd.com/product/sunshine-100-w-12-v-monocrystalline-solar-panel-ss-100-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-130w-germany-cell-12v-mono-solar-panel-6b03b7ee", {"price":3250,"url":"https://www.muthobd.com/product/sunshine-130-w-12-v-monocrystalline-solar-panel-ss-130-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-150w-germany-cell-12v-mono-solar-panel-c10a9718", {"price":3750,"url":"https://www.muthobd.com/product/sunshine-150-w-12-v-monocrystalline-solar-panel-ss-150-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-170w-germany-cell-12v-mono-solar-panel-281a53ae", {"price":4250,"url":"https://www.muthobd.com/product/sunshine-170-w-12-v-monocrystalline-solar-panel-ss-170-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-200w-germany-cell-12v-mono-solar-panel-2243e430", {"price":5000,"url":"https://www.muthobd.com/product/sunshine-200-w-12-v-monocrystalline-solar-panel-ss-200-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-220w-germany-cell-12v-mono-bifacial-solar-panel-113a70f0", {"price":5940,"url":"https://www.muthobd.com/category/solar-panel/shop","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-220w-germany-cell-12v-mono-solar-panel-e2ffe457", {"price":5500,"url":"https://www.muthobd.com/product/sunshine-220-w-12-v-monocrystalline-solar-panel-ss-220-w-m","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-250w-germany-cell-24v-mono-solar-panel-530fe05a", {"price":6125,"url":"https://www.bptlbd.com/product-details.php?slug=sunshine-250w-germany-cell-24v-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-55w-germany-cell-12v-mono-solar-panel-aacebe13", {"price":1460,"url":"https://www.bptlbd.com/product-details.php?slug=sunshine-55w-germany-cell-12v-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-65w-germany-cell-12v-mono-solar-panel-12de7624", {"price":1595,"url":"https://www.bptlbd.com/product-details.php?slug=sunshine-65w-germany-cell-12v-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-80w-germany-cell-12v-mono-solar-panel-b7ee3fef", {"price":1960,"url":"https://www.bptlbd.com/product-details.php?slug=sunshine-80w-germany-cell-12v-mono-solar-panel","checkedAt":"2026-12-08"}],
    ["ext-sunshine-sunshine-85w-germany-cell-12v-mono-solar-panel-060d540a", {"price":2125,"url":"https://www.muthobd.com/product/sunshine-85-w-12-v-monocrystalline-solar-panel-ss-85-w-m","checkedAt":"2026-12-08"}]
  ]);
  const deshV16Matched = new Set();
  for (const record of generated) {
    const candidate = deshV16MarketPrices.get(String(record.id));
    if (!candidate) continue;
    deshV16Matched.add(String(record.id));
    if (record.price !== null) continue; // newer valid source price takes priority
    record.price = candidate.price;
    record.priceText = 'Tk ' + candidate.price.toLocaleString('en-US');
  }
  if (deshV16Matched.size !== deshV16MarketPrices.size) throw new Error('Desh Solar V16 market-price match count failed');
  // DESH_SOLAR_V16_RESEARCHED_MARKET_PRICE_OVERRIDES_END

  // DESH_SOLAR_V17_76_INDICATIVE_WEB_PRICES_START
  // Display-only market estimates for 41 quote-only records. Prior 34 V16 numeric prices are preserved.
  // Never turn these estimates into numeric checkout prices without seller approval.
  const deshV17IndicativePrices = new Map([
    ["ext-dye-artisans-dye-artisans-48v-100ah-lithium-battery-70f98298", "Est. Tk 129,500"],
    ["ext-genixgreen-es-box49-b5994e94", "Est. Tk 250,000–425,000"],
    ["ext-genixgreen-g-cube-01w-241-e3e35a70", "Est. Tk 3,500,000–9,000,000"],
    ["ext-li-max-li-max-12-8v-100ah-lifepo-lithium-battery-battery-a4235eb1", "Est. Tk 24,000"],
    ["ext-li-max-li-max-25-6v-100ah-lifepo-lithium-battery-2af9a0b8", "Est. Tk 48,900"],
    ["ext-lvtopsun-lvtopsun-51-2v-314ah-16kwh-lithium-battery-12435ee1", "Est. Tk 250,000"],
    ["ext-lvtopsun-lvtopsun-51-2v-314ah-lithium-battery-c61d3708", "Est. Tk 250,000"],
    ["ext-other-lithium-battery-51-2v100ah-lithium-b8531429", "Est. Tk 75,000–155,000"],
    ["ext-crown-micro-vmgi-350kw-1-1dffc500", "Est. Tk 2,000,000–5,200,000"],
    ["ext-crown-micro-vmgi-350kw-2-59f2be4d", "Est. Tk 2,000,000–5,200,000"],
    ["ext-crown-micro-vmgi-40kw-11de4534", "Est. Tk 290,000–690,000"],
    ["ext-crown-micro-vmgi-60kw-4446ec41", "Est. Tk 400,000–880,000"],
    ["ext-crown-micro-vmgi-70kw-6cb937ae", "Est. Tk 490,000–1,020,000"],
    ["ext-crown-micro-vmgi-3-6kw-sp-b2cc20b8", "Est. Tk 38,000–85,000"],
    ["ext-crown-micro-vmgi-4kw-sp-b8bf41bd", "Est. Tk 42,000–90,000"],
    ["ext-crown-micro-xavier-ii-3-6kw-8557a922", "Est. Tk 42,000–95,000"],
    ["ext-crown-micro-xavier-ii-5-6kw-17807f62", "Est. Tk 52,000–130,000"],
    ["ext-savx-5500-48v-de6e43b3", "Est. Tk 65,000"],
    ["ext-solis-s6-gc125k-bf145a45", "Est. Tk 580,000–1,200,000"],
    ["ext-solis-s6-eh3p12k02-nv-yd-l-ab123961", "Est. Tk 175,000–370,000"],
    ["ext-deye-deye-6kw-hybrid-solar-inverter-f2be1be5", "Est. Tk 95,000–210,000"],
    ["ext-su-vastika-su-vastika-1350-12v-pure-sign-wave-home-ips-ups-9bce682b", "Est. Tk 14,500"],
    ["ext-su-vastika-suvastika-solar-hybrid-pcu-pwm-1100-12v-419a4a4e", "Est. Tk 14,500"],
    ["ext-sunon-sunon-pro-3-5kw-off-grid-solar-inverter-price-in-bangladesh-c4c28c9b", "Est. Tk 32,900"],
    ["ext-sunon-sunon-pro-5-5kw-off-grid-solar-inverter-price-in-bangladesh-d8d01139", "Est. Tk 45,000"],
    ["ext-ae-solar-md-144-056e91ca", "Est. Tk 12,650"],
    ["ext-ae-solar-me-120bs-8686b853", "Est. Tk 11,800–19,000"],
    ["ext-ja-solar-ja-solar-deep-blue-4-0-pro-615w-bifacial-solar-panel-0f23c9da", "Est. Tk 13,225"],
    ["ext-jinko-solar-jinko-585w-n-type-bifacial-solar-panel-87ac0b6a", "Est. Tk 11,993"],
    ["ext-jinko-solar-jinko-585w-n-type-bifacial-solar-panel-official-9d846164", "Est. Tk 12,285"],
    ["ext-jinko-solar-jinko-615w-n-type-bifacial-solar-panel-official-bcd7b6c7", "Est. Tk 12,915"],
    ["ext-rec-rec-twinpeak-4-black-series-365w-half-cut-mono-solar-panel-00f271ba", "Est. Tk 7,200–14,000"],
    ["ext-rec-rec-twinpeak-4-series-365w-half-cut-mono-solar-panel-79475d5a", "Est. Tk 7,200–14,000"],
    ["ext-sunshine-sunshine-200w-germany-cell-12v-mono-bifacial-solar-panel-4e00902e", "Est. Tk 4,600–8,200"],
    ["ext-sunshine-sunshine-300w-germany-cell-12v-mono-bifacial-solar-panel-608d282b", "Est. Tk 6,400–12,500"],
    ["ext-sunshine-sunshine-50w-mono-solar-panel-12v-1f926988", "Est. Tk 1,600–2,720"],
    ["ext-other-1500w-solar-system-with-lithium-battery-b7e6bd52", "Est. Tk 67,000"],
    ["ext-solis-5kw-solis-hybrid-inverter-with-5kw-lithium-battery-combo-package-3acde5bf", "Est. Tk 175,000–345,000"],
    ["ext-solis-8kw-solis-hybrid-inverter-with-10kw-lithium-battery-combo-package-1b23407e", "Est. Tk 360,000–700,000"],
    ["ext-solis-solis-3kw-hybrid-solar-system-package-2479e977", "Est. Tk 120,000–360,000"],
    ["ext-solis-solis-6kw-hybrid-solar-system-package-83e9494f", "Est. Tk 220,000–590,000"]
  ]);
  const deshV17Seen = new Set();
  for (const record of generated) {
    const estimate = deshV17IndicativePrices.get(String(record.id));
    if (!estimate) continue;
    deshV17Seen.add(String(record.id));
    if (record.price === null) record.priceText = estimate;
  }
  if (deshV17Seen.size !== 41) throw new Error('V17 price reference identity mismatch: '+deshV17Seen.size);
  // DESH_SOLAR_V17_76_INDICATIVE_WEB_PRICES_END

  const ts =
    `/* AUTO-GENERATED by scripts/sync-external-products.mjs.\n` +
    ` * Generated: ${new Date().toISOString()}\n` +
    ` * Competitor/source images are NEVER used in customer-facing product fields.\n` +
    ` * Production images must exist under public/assets/products/.\n` +
    ` */\n` +
    `import type { Product } from "./products";\n\n` +
    `export const externalProducts = ${tsString(
      generated
    )} as unknown as Product[];\n`;

  await fs.writeFile(
    OUTPUT_TS,
    ts,
    "utf8"
  );

  const sourceRows =
    unique.flatMap(
      (item) =>
        item.sourceUrls.map(
          (
            sourceUrl,
            index
          ) => ({
            id:
              item.id,

            name:
              cleanSourceBranding(
                item.title
              ),

            brand:
              item.brandLabel,

            model:
              item.model,

            category:
              item.classification
                .category,

            subcategory:
              item.classification
                .subcategory,

            sourceSite:
              item.sources[
                index
              ] ||
              item.sources[
                0
              ],

            sourceUrl,

            sourcePrice:
              item.sourcePrices[
                index
              ] ??
              "",

            sourcePriceText:
              item.sourcePriceTexts[
                index
              ] ||
              "",

            approvedImagePrefix:
              item.approvedImages
                .prefix,

            approvedImage:
              item.approvedImages
                .main,

            referenceImages:
              item.referenceImages.join(
                " | "
              ),

            review:
              item.model &&
              item.approvedImages
                .gallery.length
                ? "ready"
                : "needs-approved-image-or-model-review",
          })
        )
    );

  await fs.writeFile(
    path.join(
      REPORT_DIR,
      "catalog-source.csv"
    ),

    toCsv(
      sourceRows,
      [
        "id",
        "name",
        "brand",
        "model",
        "category",
        "subcategory",
        "sourceSite",
        "sourceUrl",
        "sourcePrice",
        "sourcePriceText",
        "approvedImagePrefix",
        "approvedImage",
        "referenceImages",
        "review",
      ]
    ),

    "utf8"
  );

  await fs.writeFile(
    path.join(
      REPORT_DIR,
      "duplicate-report.csv"
    ),

    toCsv(
      duplicateRows,
      [
        "key",
        "keptName",
        "duplicateName",
        "keptSource",
        "duplicateSource",
        "keptUrl",
        "duplicateUrl",
      ]
    ),

    "utf8"
  );

  await fs.writeFile(
    path.join(
      REPORT_DIR,
      "image-failures.csv"
    ),

    toCsv(
      imageFailures,
      [
        "id",
        "name",
        "imageUrl",
        "error",
      ]
    ),

    "utf8"
  );

  const existingNames =
    await readExistingNames();

  const possibleExisting =
    [];

  for (
    const item of
    unique
  ) {
    let best =
      null;

    for (
      const existingName of
      existingNames
    ) {
      const score =
        jaccard(
          cleanSourceBranding(
            item.title
          ),
          existingName
        );

      if (
        !best ||
        score >
        best.score
      ) {
        best = {
          existingName,
          score,
        };
      }
    }

    if (
      best &&
      best.score >=
        0.67
    ) {
      possibleExisting.push({
        importedName:
          cleanSourceBranding(
            item.title
          ),

        existingName:
          best.existingName,

        similarity:
          best.score.toFixed(
            3
          ),

        sourceUrl:
          item.sourceUrls[
            0
          ],

        action:
          best.score >=
          0.86
            ? "LIKELY DUPLICATE - REVIEW"
            : "POSSIBLE DUPLICATE - REVIEW",
      });
    }
  }

  await fs.writeFile(
    path.join(
      REPORT_DIR,
      "possible-existing-duplicates.csv"
    ),

    toCsv(
      possibleExisting,
      [
        "importedName",
        "existingName",
        "similarity",
        "sourceUrl",
        "action",
      ]
    ),

    "utf8"
  );

  const approvedProductCount =
    unique.filter(
      (item) =>
        item.approvedImages
          .gallery.length >
        0
    ).length;

  const placeholderProductCount =
    unique.length -
    approvedProductCount;

  const summary = {
    generatedAt:
      new Date().toISOString(),

    sourcePageRecords:
      allDiscovered.length,

    uniqueExternalProducts:
      unique.length,

    exactExternalDuplicatesMerged:
      duplicateRows.length,

    possibleExistingDeshSolarDuplicates:
      possibleExisting.length,

    approvedProductImagesFound:
      approvedProductCount,

    productsUsingPlaceholder:
      placeholderProductCount,

    referenceImagesAvailable:
      unique.reduce(
        (
          sum,
          item
        ) =>
          sum +
          item.referenceImages
            .length,
        0
      ),

    referenceImageFailures:
      imageFailures.length,

    categories:
      Object.fromEntries(
        [
          ...new Set(
            unique.map(
              (item) =>
                item
                  .classification
                  .category
            )
          ),
        ]
          .sort()
          .map(
            (
              category
            ) => [
              category,

              unique.filter(
                (item) =>
                  item
                    .classification
                    .category ===
                  category
              ).length,
            ]
          )
      ),

    brands:
      Object.fromEntries(
        [
          ...new Set(
            unique.map(
              (item) =>
                item.brandLabel
            )
          ),
        ]
          .sort(
            (
              a,
              b
            ) =>
              a.localeCompare(
                b
              )
          )
          .map(
            (
              brand
            ) => [
              brand,

              unique.filter(
                (item) =>
                  item.brandLabel ===
                  brand
              ).length,
            ]
          )
      ),

    note:
      "Customer-facing images come only from public/assets/products/. Source images are reference-only. Product price uses the lowest valid matched source price. Brands are canonicalized, invalid source labels fall back to Other, and known truncated model values are corrected from exact product titles.",
  };

  await fs.writeFile(
    path.join(
      REPORT_DIR,
      "import-summary.json"
    ),

    JSON.stringify(
      summary,
      null,
      2
    ) +
    "\n",

    "utf8"
  );

  console.log(
    "\nDONE"
  );

  console.log(
    JSON.stringify(
      summary,
      null,
      2
    )
  );

  console.log(
    `\nGenerated: ${path.relative(
      ROOT,
      OUTPUT_TS
    )}`
  );

  console.log(
    `Approved:  ${path.relative(
      ROOT,
      APPROVED_IMAGE_DIR
    )}`
  );

  if (
    DOWNLOAD_REFERENCE_IMAGES
  ) {
    console.log(
      `Reference: ${path.relative(
        ROOT,
        REFERENCE_IMAGE_DIR
      )}`
    );
  } else {
    console.log(
      "Reference: disabled (DOWNLOAD_SOURCE_IMAGES=0)"
    );
  }

  console.log(
    `Reports:   ${path.relative(
      ROOT,
      REPORT_DIR
    )}`
  );
}

main().catch(
  (error) => {
    console.error(
      "\nIMPORT FAILED"
    );

    console.error(
      error
    );

    process.exitCode =
      1;
  }
);




