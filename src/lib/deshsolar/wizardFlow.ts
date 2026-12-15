/** Build Your System V2: confirmed routing rules, not electrical design rules. */
export const properties = ["Home", "Business", "Factory", "Agriculture", "Filling Station", "Cold Storage", "EV Charging Station", "Solar Energy Plant", "Other"] as const;
export type PropertyType = typeof properties[number];
export type GoalType = "Reduce Grid Use" | "Backup" | "Solar + Backup" | "Maximum Independence" | "Expert Advice" | "Solar Energy Plant" | "ESS" | "ESS + Energy Export" | "Swapping Station" | "DC to DC Charging";
type GoalOption = readonly [GoalType, string, string, string];
const standard: readonly GoalOption[] = [
  ["Reduce Grid Use", "↓", "Reduce Electricity Bill", "Prioritize solar generation and daytime grid offset."],
  ["Backup", "▣", "Backup During Outages", "Prioritize inverter headroom, essential loads and storage."],
  ["Solar + Backup", "↯", "Solar Energy Export + Backup", "Plan energy export and outage backup; export eligibility requires review."],
  ["Maximum Independence", "∞", "100% Solar System Dependency", "Target solar independence; year-round supply requires engineering review."],
  ["Expert Advice", "?", "I Need Expert Advice", "Collect the basics and let Desh Solar engineers determine the right architecture."],
];
const plant: GoalOption = ["Solar Energy Plant", "☀", "Solar Energy Plant", "Collect site and grid connection information for a generation project."];
const ev: readonly GoalOption[] = [
  ["Reduce Grid Use", "★", "Reduce Electricity Bill", "Prioritize solar generation and daytime grid offset."],
  ["ESS", "★", "ESS Energy Storage System", "Plan energy storage for charging demand."],
  ["ESS + Energy Export", "★★", "ESS + Energy Export", "Plan storage and energy export together."],
  ["Swapping Station", "★★", "Swapping Station", "Plan battery swapping infrastructure."],
  ["DC to DC Charging", "★★★", "DC to DC Charging", "Plan a dedicated DC charging architecture."],
];
export function goalsFor(property: PropertyType): readonly GoalOption[] {
  return property === "EV Charging Station" ? ev : property === "Solar Energy Plant" ? [...standard, plant] : standard;
}
export function normalizeGoal(property: PropertyType, goal: GoalType): GoalType {
  if (goalsFor(property).some(g => g[0] === goal)) return goal;
  return property === "EV Charging Station" ? "Reduce Grid Use" : "Solar + Backup";
}
export function goalLabel(goal: GoalType): string {
  return [...standard, plant, ...ev].find(g => g[0] === goal)?.[2] ?? goal;
}
export function applicableSteps(goal: GoalType): readonly number[] {
  return goal === "Reduce Grid Use" ? [0, 1, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
}
export function adjacentStep(goal: GoalType, step: number, direction: -1 | 1): number {
  const route = applicableSteps(goal);
  if (direction === 1) return route.find(n => n > step) ?? route[route.length - 1];
  return [...route].reverse().find(n => n < step) ?? route[0];
}
export function progressPercent(goal: GoalType, step: number): number {
  const route = applicableSteps(goal);
  return route.filter(n => n <= step).length / route.length * 100;
}
export function planningPolicy(property: PropertyType, goal: GoalType): "bill" | "consultation" | "existing" {
  if (goal === "Reduce Grid Use") return "bill";
  if (["Cold Storage", "EV Charging Station", "Solar Energy Plant"].includes(property)) return "consultation";
  return "existing";
}
