/**
 * No pre-approved manufacturer specifications yet.
 * Every record must be transcribed from the exact official manufacturer
 * manual/datasheet and independently reviewed before being added here.
 * A product catalog string is not a certified electrical specification.
 */
import type { VerifiedProductSpec } from "./equipmentCompatibility";
export const verifiedEquipmentRegistry: readonly VerifiedProductSpec[] = [];
export const lookupVerifiedEquipment = (productId: string): VerifiedProductSpec | undefined =>
  verifiedEquipmentRegistry.find(spec => spec.productId === productId);
