/** Desh Solar Phase B: centralized, display-only catalog localization foundation.
 * This module never edits product data or declares electrical compatibility.
 * Unknown product names stay unchanged and are explicitly flagged for review.
 */
export type CatalogField = "name" | "brandLabel" | "model" | "id" | "power" | "priceText" | "categoryLabel" | "subcategory" | "role" | "bestFor" | "warranty" | "apps";
export type Locale = "bn" | "en";
export type LocalizationDecision = { text: string; status: "mapped" | "protected" | "needs_review" | "english"; source: string };
const PHRASES = new Map<string, string>([
  ["12V Systems", "12V \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae"],
  ["12V-class applications", "12V \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf\u09b0 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0"],
  ["24V Systems", "24V \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae"],
  ["48/51V Class", "48/51V \u09b6\u09cd\u09b0\u09c7\u09a3\u09bf"],
  ["4kWh Storage", "4kWh \u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["AC Circuit Breaker", "AC \u09b8\u09be\u09b0\u09cd\u0995\u09bf\u099f \u09ac\u09cd\u09b0\u09c7\u0995\u09be\u09b0"],
  ["AC MCB", "AC MCB"],
  ["AC SPD", "AC SPD"],
  ["ATS", "ATS"],
  ["AVR / Voltage Stabilizer", "AVR / \u09ad\u09cb\u09b2\u09cd\u099f\u09c7\u099c \u09b8\u09cd\u099f\u09cd\u09af\u09be\u09ac\u09bf\u09b2\u09be\u0987\u099c\u09be\u09b0"],
  ["Backup", "\u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Backup Conversion + Control", "\u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa \u09b0\u09c2\u09aa\u09be\u09a8\u09cd\u09a4\u09b0 \u0993 \u09a8\u09bf\u09af\u09bc\u09a8\u09cd\u09a4\u09cd\u09b0\u09a3"],
  ["Balance of System", "\u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae\u09c7\u09b0 \u09b8\u09b9\u09be\u09af\u09bc\u0995 \u0989\u09aa\u0995\u09b0\u09a3"],
  ["Bifacial", "\u09ac\u09be\u0987\u09ab\u09c7\u09b8\u09bf\u09af\u09bc\u09be\u09b2"],
  ["Bifacial Solar Panel", "\u09ac\u09be\u0987\u09ab\u09c7\u09b8\u09bf\u09af\u09bc\u09be\u09b2 \u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
  ["Business", "\u09ac\u09cd\u09af\u09ac\u09b8\u09be"],
  ["Cable Management", "\u0995\u09c7\u09ac\u09b2 \u09ac\u09cd\u09af\u09ac\u09b8\u09cd\u09a5\u09be\u09aa\u09a8\u09be"],
  ["Charge Controller", "\u099a\u09be\u09b0\u09cd\u099c \u0995\u09a8\u09cd\u099f\u09cd\u09b0\u09cb\u09b2\u09be\u09b0"],
  ["Commercial", "\u09ac\u09be\u09a3\u09bf\u099c\u09cd\u09af\u09bf\u0995"],
  ["Compact Battery", "\u099b\u09cb\u099f \u0986\u0995\u09be\u09b0\u09c7\u09b0 \u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
  ["Compact Storage", "\u09b8\u09cd\u09ac\u09b2\u09cd\u09aa \u099c\u09be\u09af\u09bc\u0997\u09be\u09b0 \u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["Complete Solar Pump Solution", "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09be\u09ae\u09cd\u09aa \u09b8\u09ae\u09be\u09a7\u09be\u09a8"],
  ["Complete Solar System", "\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u09cb\u09b2\u09be\u09b0 \u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae"],
  ["Confirm current manufacturer / Desh Solar warranty", "\u09aa\u09cd\u09b0\u09b8\u09cd\u09a4\u09c1\u09a4\u0995\u09be\u09b0\u0995 / \u09a6\u09c7\u09b6 \u09b8\u09cb\u09b2\u09be\u09b0\u09c7\u09b0 \u09ac\u09b0\u09cd\u09a4\u09ae\u09be\u09a8 \u0993\u09af\u09bc\u09be\u09b0\u09c7\u09a8\u09cd\u099f\u09bf \u09a8\u09bf\u09b6\u09cd\u099a\u09bf\u09a4 \u0995\u09b0\u09c1\u09a8"],
  ["Connector", "\u0995\u09be\u09a8\u09c7\u0995\u09cd\u099f\u09b0"],
  ["Control + Conversion", "\u09a8\u09bf\u09af\u09bc\u09a8\u09cd\u09a4\u09cd\u09b0\u09a3 \u0993 \u09b0\u09c2\u09aa\u09be\u09a8\u09cd\u09a4\u09b0"],
  ["Conversion + Control", "\u09b0\u09c2\u09aa\u09be\u09a8\u09cd\u09a4\u09b0 \u0993 \u09a8\u09bf\u09af\u09bc\u09a8\u09cd\u09a4\u09cd\u09b0\u09a3"],
  ["DC Cable", "DC \u0995\u09c7\u09ac\u09b2"],
  ["DC Circuit Breaker", "DC \u09b8\u09be\u09b0\u09cd\u0995\u09bf\u099f \u09ac\u09cd\u09b0\u09c7\u0995\u09be\u09b0"],
  ["DC Fuse", "DC \u09ab\u09bf\u0989\u099c"],
  ["DC MCB", "DC MCB"],
  ["DC MCCB", "DC MCCB"],
  ["DC SPD", "DC SPD"],
  ["Emergency Backup", "\u099c\u09b0\u09c1\u09b0\u09bf \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Emergency Power", "\u099c\u09b0\u09c1\u09b0\u09bf \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce"],
  ["Energy Storage", "\u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["Fuse Holder", "\u09ab\u09bf\u0989\u099c \u09b9\u09cb\u09b2\u09cd\u09a1\u09be\u09b0"],
  ["General PV", "\u09b8\u09be\u09a7\u09be\u09b0\u09a3 PV"],
  ["High-output PV", "\u0989\u099a\u09cd\u099a \u0995\u09cd\u09b7\u09ae\u09a4\u09be\u09b0 PV"],
  ["Higher Ah", "\u09ac\u09c7\u09b6\u09bf Ah"],
  ["Home", "\u09ac\u09be\u09b8\u09be"],
  ["Home / Office Backup", "\u09ac\u09be\u09b8\u09be / \u0985\u09ab\u09bf\u09b8\u09c7\u09b0 \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Home Backup", "\u09ac\u09be\u09b8\u09be\u09b0 \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Home Essentials", "\u09ac\u09be\u09b8\u09be\u09b0 \u099c\u09b0\u09c1\u09b0\u09bf \u09aa\u09cd\u09b0\u09af\u09bc\u09cb\u099c\u09a8"],
  ["Home Hybrid", "\u09ac\u09be\u09b8\u09be\u09b0 \u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1"],
  ["Home IPS", "\u09ac\u09be\u09b8\u09be\u09b0 \u0986\u0987\u09aa\u09bf\u098f\u09b8"],
  ["Hybrid", "\u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1"],
  ["Hybrid Backup", "\u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1 \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Hybrid Solar Inverter", "\u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1 \u09b8\u09cb\u09b2\u09be\u09b0 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
  ["Industrial", "\u09b6\u09bf\u09b2\u09cd\u09aa"],
  ["Irrigation", "\u09b8\u09c7\u099a"],
  ["Large Home", "\u09ac\u09a1\u09bc \u09ac\u09be\u09b8\u09be"],
  ["Large Portable Backup", "\u09ac\u09a1\u09bc \u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Large Storage", "\u09ac\u09a1\u09bc \u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["Lightning Protection", "\u09ac\u099c\u09cd\u09b0\u09aa\u09be\u09a4 \u09b8\u09c1\u09b0\u0995\u09cd\u09b7\u09be"],
  ["Lithium Battery", "\u09b2\u09bf\u09a5\u09bf\u09af\u09bc\u09be\u09ae \u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
  ["Long Backup", "\u09a6\u09c0\u09b0\u09cd\u0998 \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Mid-size Storage", "\u09ae\u09be\u099d\u09be\u09b0\u09bf \u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["Mobile Power", "\u099a\u09b2\u09ae\u09be\u09a8 \u0985\u09ac\u09b8\u09cd\u09a5\u09be\u09af\u09bc \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce"],
  ["Mounting Structure", "\u09ae\u09be\u0989\u09a8\u09cd\u099f\u09bf\u0982 \u0995\u09be\u09a0\u09be\u09ae\u09cb"],
  ["N-Type TOPCon", "N-Type TOPCon"],
  ["Off-Grid Hybrid Inverter", "\u0985\u09ab-\u0997\u09cd\u09b0\u09bf\u09a1 \u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
  ["On-Grid Hybrid Inverter", "\u0985\u09a8-\u0997\u09cd\u09b0\u09bf\u09a1 \u09b9\u09be\u0987\u09ac\u09cd\u09b0\u09bf\u09a1 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
  ["On-Grid Inverter", "\u0985\u09a8-\u0997\u09cd\u09b0\u09bf\u09a1 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
  ["Online UPS", "\u0985\u09a8\u09b2\u09be\u0987\u09a8 UPS"],
  ["Outdoor / Emergency", "\u09ac\u09be\u0987\u09b0\u09c7\u09b0 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 / \u099c\u09b0\u09c1\u09b0\u09bf \u09aa\u09b0\u09bf\u09b8\u09cd\u09a5\u09bf\u09a4\u09bf"],
  ["Portable", "\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af"],
  ["Portable Backup", "\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Portable Power Station", "\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af \u09aa\u09be\u0993\u09af\u09bc\u09be\u09b0 \u09b8\u09cd\u099f\u09c7\u09b6\u09a8"],
  ["Portable Storage", "\u09ac\u09b9\u09a8\u09af\u09cb\u0997\u09cd\u09af \u09b6\u0995\u09cd\u09a4\u09bf \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3"],
  ["Power Continuity", "\u09a8\u09bf\u09b0\u09ac\u099a\u09cd\u099b\u09bf\u09a8\u09cd\u09a8 \u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce"],
  ["Single Phase", "\u09b8\u09bf\u0999\u09cd\u0997\u09c7\u09b2 \u09ab\u09c7\u099c"],
  ["Small Backup", "\u09b8\u09cd\u09ac\u09b2\u09cd\u09aa \u09ac\u09cd\u09af\u09be\u0995\u0986\u09aa"],
  ["Small Business", "\u099b\u09cb\u099f \u09ac\u09cd\u09af\u09ac\u09b8\u09be"],
  ["Small Loads", "\u09b8\u09cd\u09ac\u09b2\u09cd\u09aa \u09b2\u09cb\u09a1"],
  ["Smaller arrays", "\u099b\u09cb\u099f \u09b8\u09cb\u09b2\u09be\u09b0 \u0985\u09cd\u09af\u09be\u09b0\u09c7"],
  ["Solar Accessory", "\u09b8\u09cb\u09b2\u09be\u09b0\u09c7\u09b0 \u0986\u09a8\u09c1\u09b7\u0999\u09cd\u0997\u09bf\u0995 \u0989\u09aa\u0995\u09b0\u09a3"],
  ["Solar Conversion", "\u09b8\u09cc\u09b0\u09ac\u09bf\u09a6\u09cd\u09af\u09c1\u09ce \u09b0\u09c2\u09aa\u09be\u09a8\u09cd\u09a4\u09b0"],
  ["Solar IPS", "\u09b8\u09cb\u09b2\u09be\u09b0 \u0986\u0987\u09aa\u09bf\u098f\u09b8"],
  ["Solar Installation", "\u09b8\u09cb\u09b2\u09be\u09b0 \u09b8\u09cd\u09a5\u09be\u09aa\u09a8"],
  ["Solar Inverter", "\u09b8\u09cb\u09b2\u09be\u09b0 \u0987\u09a8\u09ad\u09be\u09b0\u09cd\u099f\u09be\u09b0"],
  ["Solar Lighting", "\u09b8\u09cb\u09b2\u09be\u09b0 \u0986\u09b2\u09cb\u0995\u09b8\u099c\u09cd\u099c\u09be"],
  ["Solar Panel", "\u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09cd\u09af\u09be\u09a8\u09c7\u09b2"],
  ["Solar Pumping", "\u09b8\u09cb\u09b2\u09be\u09b0 \u09aa\u09be\u09ae\u09cd\u09aa\u09bf\u0982"],
  ["Solar Tools", "\u09b8\u09cb\u09b2\u09be\u09b0 \u09b8\u09b0\u099e\u09cd\u099c\u09be\u09ae"],
  ["System Integration", "\u09b8\u09bf\u09b8\u09cd\u099f\u09c7\u09ae \u09b8\u09ae\u09a8\u09cd\u09ac\u09af\u09bc"],
  ["Three Phase", "\u09a5\u09cd\u09b0\u09bf \u09ab\u09c7\u099c"],
  ["Tubular Battery", "\u099f\u09bf\u0989\u09ac\u09c1\u09b2\u09be\u09b0 \u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
  ["UPS Battery", "UPS \u09ac\u09cd\u09af\u09be\u099f\u09be\u09b0\u09bf"],
  ["VA / Voltage Protector", "VA / \u09ad\u09cb\u09b2\u09cd\u099f\u09c7\u099c \u09aa\u09cd\u09b0\u099f\u09c7\u0995\u09cd\u099f\u09b0"]
]);

const PROTECTED_FIELDS = new Set<CatalogField>(["brandLabel", "model", "id", "power", "priceText"]);
const BENGALI_DIGITS = "\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef";
/** Expose a copy for audits; never mutate the registry at runtime. */
export function catalogDictionary(): ReadonlyArray<readonly [string, string]> {
  return Array.from(PHRASES.entries());
}
/** The original catalog value is always returned in English mode. */
export function localizeCatalogField(value: string, field: CatalogField, locale: Locale): LocalizationDecision {
  if (locale === "en") return { text: value, status: "english", source: value };
  if (PROTECTED_FIELDS.has(field)) return { text: value, status: "protected", source: value };
  const mapped = PHRASES.get(value.trim());
  if (mapped !== undefined) return { text: mapped, status: "mapped", source: value };
  if (/^[\d\s.,+\-\/%()×:]+$/.test(value)) return { text: value, status: "protected", source: value };
  // Important: translating the individual tokens of a brand/model-rich title is unsafe.
  return { text: value, status: "needs_review", source: value };
}
/** For UI display only; never use in model matching, calculations, links or search. */
export function localizeDisplayNumber(value: string | number, locale: Locale): string {
  const s = String(value);
  if (locale === "en") return s;
  return s.replace(/[0-9]/g, d => BENGALI_DIGITS[Number(d)]);
}
/** Future product title overrides must be keyed by canonical product ID, not broad token substitutions. */
export function localizeCatalogTitle(title: string, productId: string, locale: Locale, approvedOverrides: Readonly<Record<string, string>> = {}): LocalizationDecision {
  if (locale === "en") return { text: title, status: "english", source: title };
  const approved = Object.prototype.hasOwnProperty.call(approvedOverrides, productId) ? approvedOverrides[productId] : undefined;
  if (approved !== undefined && approved.trim()) return { text: approved, status: "mapped", source: title };
  return { text: title, status: "needs_review", source: title };
}
