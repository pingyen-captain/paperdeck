import type { Design } from "@/schema/deck";

/**
 * Default type scale. Layout files multiply these by per-element scale factors
 * (e.g. cover hero = 1.25× hero) so a single slider in the panel ripples
 * proportionally across the deck.
 */
export const DEFAULT_TYPE_SCALE = {
  hero: 200, // cover gets bumped to ~240
  heading: 76,
  subhead: 40,
  body: 36,
  caption: 22,
} as const;

export function ts(design: Design, key: keyof typeof DEFAULT_TYPE_SCALE): number {
  return design.typeScale?.[key] ?? DEFAULT_TYPE_SCALE[key];
}

/**
 * Per-element scale factor relative to the canonical token.
 * Lets one slider drive multiple sizes without losing visual hierarchy.
 */
export const SCALE = {
  coverHero: 1.2, // cover hero = hero × 1.2
  coverSubtitle: 1.4, // subhead × 1.4
  coverBody: 1.0,
  contentHeading: 1.0,
  contentBullet: 1.0,
  twoColHeading: 1.105,
  twoColColTitle: 1.0,
  twoColBullet: 0.78,
  numberedHeading: 1.05,
  numberedItemTitle: 0.78,
  numberedItemNum: 0.84,
  numberedItemBody: 0.61,
  storyLine: 1.05,
  tractionHeading: 0.95,
  tractionBullet: 0.78,
  visionTagline: 1.47,
} as const;

export function getTextAlign(design: Design): "left" | "center" | "right" {
  return design.layout?.textAlign ?? "left";
}

export function alignToFlex(
  align: "left" | "center" | "right",
): "flex-start" | "center" | "flex-end" {
  return align === "left"
    ? "flex-start"
    : align === "right"
      ? "flex-end"
      : "center";
}
