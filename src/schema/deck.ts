import { z } from "zod";

/**
 * paperdeck schema v1
 *
 * Design decision: layout-specific page shapes (not generic blocks).
 * Each layout is its own discriminated union member — agents & editor
 * both know exactly which slots exist per layout.
 */

// ─── primitives ───────────────────────────────────────────────────────────

/**
 * RichText is an array of runs. Each run is a chunk of text that may
 * have inline emphasis (accent color + bold). Authoring this way is
 * easier than computing character ranges, and edits don't desync indices.
 */
export const RichRun = z.object({
  text: z.string(),
  emphasis: z.boolean().optional(),
});
export type RichRun = z.infer<typeof RichRun>;

export const RichText = z.array(RichRun);
export type RichText = z.infer<typeof RichText>;

const StoryLine = z.object({
  text: z.string(),
  emphasis: z.boolean().optional(),
});

const NumberedItem = z.object({
  num: z.string(),
  title: z.string(),
  body: z.string(),
});

const StatCell = z.object({
  big: z.string(),
  label: z.string(),
});

const RedLineCell = z.object({
  label: z.string(),
  body: z.string(),
});

const FooterBand = z.discriminatedUnion("variant", [
  z.object({
    variant: z.literal("why-now"),
    eyebrow: z.string().default("Why Now"),
    body: RichText,
  }),
  z.object({
    variant: z.literal("red-line"),
    title: z.string(),
    subtitle: z.string(),
    cells: z.array(RedLineCell),
  }),
  z.object({
    variant: z.literal("stats"),
    cells: z.array(StatCell),
    footnote: z.string().optional(),
  }),
  z.object({
    variant: z.literal("ask"),
    label: z.string().default("ASK"),
    amount: z.string(),
    breakdown: z.string(),
  }),
]);
export type FooterBand = z.infer<typeof FooterBand>;

// ─── page layouts ─────────────────────────────────────────────────────────

/** Optional side image — used by Content layout for text + side image */
const InlineImage = z.object({
  src: z.string(),
  alt: z.string().optional(),
  position: z.enum(["left", "right"]).optional(),
  /** width as percentage of canvas, default 40 */
  widthPct: z.number().optional(),
  fit: z.enum(["cover", "contain"]).optional(),
});

const CoverPage = z.object({
  id: z.string(),
  layout: z.literal("cover"),
  hero: z.string(),
  subtitle: z.string().optional(),
  body: z.string().optional(),
  footer_left: z.string().optional(),
  footer_right: z.string().optional(),
});

const ContentPage = z.object({
  id: z.string(),
  layout: z.literal("content"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  heading: z.string(),
  bullets: z.array(RichText),
  footer_band: FooterBand.optional(),
  image: InlineImage.optional(),
});

const StoryPage = z.object({
  id: z.string(),
  layout: z.literal("story"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  lines: z.array(StoryLine),
  footnote: z.string().optional(),
});

const TwoColPage = z.object({
  id: z.string(),
  layout: z.literal("two-col"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  heading: z.string(),
  subtitle: z.string().optional(),
  col_left: z.object({
    title: z.string(),
    bullets: z.array(RichText),
  }),
  col_right: z.object({
    title: z.string(),
    star: z.boolean().optional(),
    bullets: z.array(RichText),
  }),
  footer_band: FooterBand.optional(),
});

const NumberedListPage = z.object({
  id: z.string(),
  layout: z.literal("numbered-list"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  heading: z.string(),
  items: z.array(NumberedItem),
  footer_band: FooterBand.optional(),
});

const TractionPage = z.object({
  id: z.string(),
  layout: z.literal("traction"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  heading: z.string(),
  progress_bullets: z.array(RichText),
  team_card: z.object({
    lines: z.array(z.string()),
    highlight_last: z.boolean().optional(),
  }),
  footer_band: FooterBand.optional(),
  vision: RichText.optional(),
});

const ImageFilter = z.object({
  brightness: z.number().optional(),
  contrast: z.number().optional(),
  saturate: z.number().optional(),
});

const ImagePage = z.object({
  id: z.string(),
  layout: z.literal("image"),
  /** Image src — either a data URL (base64) or HTTP URL */
  src: z.string(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  fit: z.enum(["cover", "contain"]).optional(),
  /** CSS object-position e.g. "50% 30%" — controls focal point under cover */
  position: z.string().optional(),
  /** Scale multiplier 1.0–3.0 — zooms within frame */
  scale: z.number().optional(),
  filter: ImageFilter.optional(),
});

/** Grid of images on one page — 2 / 3 / 4 columns supported */
const ImageGridPage = z.object({
  id: z.string(),
  layout: z.literal("image-grid"),
  eyebrow_zh: z.string().optional(),
  eyebrow_en: z.string().optional(),
  heading: z.string().optional(),
  columns: z.number().min(1).max(4),
  cells: z.array(
    z.object({
      src: z.string(),
      caption: z.string().optional(),
      alt: z.string().optional(),
    }),
  ),
});

export const Page = z.discriminatedUnion("layout", [
  CoverPage,
  ContentPage,
  StoryPage,
  TwoColPage,
  NumberedListPage,
  TractionPage,
  ImagePage,
  ImageGridPage,
]);
export type Page = z.infer<typeof Page>;

// ─── deck ─────────────────────────────────────────────────────────────────

export const Design = z.object({
  palette: z.object({
    bg: z.string(),
    text: z.string(),
    accent: z.string(),
    muted: z.string().optional(),
    subtle: z.string().optional(),
    gold: z.string().optional(),
    darkBand: z.string().optional(),
    greenBand: z.string().optional(),
    softBox: z.string().optional(),
  }),
  fonts: z.object({
    display: z.string(),
    body: z.string(),
  }),
  /** Optional type scale — layouts fall back to defaults if unset */
  typeScale: z
    .object({
      hero: z.number().optional(),
      heading: z.number().optional(),
      subhead: z.number().optional(),
      body: z.number().optional(),
      caption: z.number().optional(),
    })
    .optional(),
  /** Optional layout overrides */
  layout: z
    .object({
      textAlign: z.enum(["left", "center", "right"]).optional(),
    })
    .optional(),
});
export type Design = z.infer<typeof Design>;

export const Deck = z.object({
  id: z.string(),
  version: z.literal(1),
  meta: z.object({
    title: z.string(),
    createdAt: z.string(),
  }),
  design: Design,
  pages: z.array(Page).min(1),
});
export type Deck = z.infer<typeof Deck>;
