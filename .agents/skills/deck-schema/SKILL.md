---
name: deck-schema
description: Field-by-field reference for `deck.json`. Lists every layout, every block field, optional vs required, and default values. Consult this before editing `deck.json` directly or before drafting a new deck. Triggers on phrases like "what fields does cover have", "what layouts exist", "schema for image-grid", "footer band variants".
---

# `deck.json` schema reference

The Zod source of truth is `src/schema/deck.ts`. This file is the human-readable summary — if it disagrees with the source, **trust the source**.

## Top-level shape

```ts
Deck = {
  id: string;           // kebab-case, used in URL /d/<id>
  version: 1;
  meta: {
    title: string;      // shown in editor toolbar + PPT title
    createdAt: string;  // ISO 8601
  };
  design: Design;
  pages: Page[];        // ≥ 1 page
}
```

## `Design`

```ts
Design = {
  palette: {
    bg: string;          // canvas background (hex)
    text: string;        // primary text
    accent: string;      // emphasis / accent (green by default)
    muted?:    string;   // grey body text
    subtle?:   string;   // hairlines / dividers
    gold?:     string;   // icon highlight (Why Now / red-line bar)
    darkBand?: string;   // red-line footer band background
    greenBand?: string;  // stats / ask footer band background
    softBox?:  string;   // why-now eyebrow box + team card background
  };
  fonts: {
    display: string;     // CSS font stack for headings
    body: string;        // CSS font stack for body
  };
  typeScale?: {          // optional overrides — layouts fall back to defaults
    hero?:     number;   // default 200 px
    heading?:  number;   // default 76 px
    subhead?:  number;   // default 40 px
    body?:     number;   // default 36 px
    caption?:  number;   // default 22 px
  };
  layout?: {
    textAlign?: "left" | "center" | "right";  // affects heading/body alignment
  };
}
```

Defaults match the G+ template (forest green + Songti TC). Don't replace the whole object — set individual fields.

## `RichText` (used in bullets, vision, footer band body)

```ts
RichText = Array<{ text: string; emphasis?: boolean }>;
```

Each element is a "run". `emphasis: true` renders that run in accent color + bold. Build by splitting a sentence at the words you want highlighted.

Example:
```jsonc
[
  { "text": "台灣 2026 年 65 歲以上達 " },
  { "text": "486 萬人", "emphasis": true },
  { "text": "(佔 20.8%)" }
]
```

---

# Page layouts (all 8)

Every page has `id: string` and `layout: <one of the 8 strings below>`. Layout-specific fields below.

## 1. `cover`

```ts
{
  layout: "cover",
  hero: string,            // big title — 6–10 chars / 2–3 words
  subtitle?: string,       // green tagline
  body?: string,           // one-line description
  footer_left?: string,    // bottom-left footer text (e.g. team / company)
  footer_right?: string,   // bottom-right footer text
}
```

## 2. `content`

```ts
{
  layout: "content",
  eyebrow_zh?: string,     // section label in Chinese
  eyebrow_en?: string,     // section label in English (caps)
  heading: string,         // page title — statement, not label. \n for line break.
  bullets: RichText[],     // 3–5 bullets
  footer_band?: FooterBand,
  image?: InlineImage,     // optional side image (40% right by default)
}
```

## 3. `story`

```ts
{
  layout: "story",
  eyebrow_zh?: string,
  eyebrow_en?: string,
  lines: Array<{ text: string; emphasis?: boolean }>,  // 3–7 lines
  footnote?: string,       // small muted text at bottom (e.g. citation)
}
```

Use for founder story, origin, "why now", customer narrative.

## 4. `two-col`

```ts
{
  layout: "two-col",
  eyebrow_zh?: string,
  eyebrow_en?: string,
  heading: string,
  subtitle?: string,                 // subtitle in muted under heading
  col_left:  { title: string; bullets: RichText[] },
  col_right: { title: string; star?: boolean; bullets: RichText[] },  // star adds ★ next to title
  footer_band?: FooterBand,
}
```

Use for Solution + Moat, Before vs After, Comparison.

## 5. `numbered-list`

```ts
{
  layout: "numbered-list",
  eyebrow_zh?: string,
  eyebrow_en?: string,
  heading: string,
  items: Array<{
    num: string,    // "1", "2", "3"... (or anything short)
    title: string,
    body: string,   // one-line explanation
  }>,
  footer_band?: FooterBand,
}
```

Use for Revenue streams, Steps, Phases, Pillars.

## 6. `traction`

```ts
{
  layout: "traction",
  eyebrow_zh?: string,
  eyebrow_en?: string,
  heading: string,
  progress_bullets: RichText[],      // left column — milestones / metrics
  team_card: {
    lines: string[],                 // right column — team makeup
    highlight_last?: boolean,        // last line gets accent color
  },
  footer_band?: FooterBand,          // typically the "ask" variant
  vision?: RichText,                 // big centered tagline at bottom
}
```

## 7. `image`

```ts
{
  layout: "image",
  src: string,             // data URL (base64) or http URL
  alt?: string,
  caption?: string,
  fit?: "cover" | "contain",  // default "cover"
  position?: string,       // CSS object-position, e.g. "50% 30%"
  scale?: number,          // 1.0 – 3.0 zoom inside frame
  filter?: {
    brightness?: number,   // default 1
    contrast?: number,     // default 1
    saturate?: number,     // default 1
  };
}
```

## 8. `image-grid`

```ts
{
  layout: "image-grid",
  eyebrow_zh?: string,
  eyebrow_en?: string,
  heading?: string,
  columns: 1 | 2 | 3 | 4,
  cells: Array<{ src: string; alt?: string; caption?: string }>,
}
```

Use for team photo wall, traction screenshots, partner logos.

---

# `FooterBand` (4 variants)

The optional `footer_band` on `content`, `two-col`, `numbered-list`, `traction` pages. Discriminated on `variant`:

### `why-now`
```ts
{ variant: "why-now", eyebrow: string, body: RichText }
```
Light-grey box at the bottom. Used for urgency / timeliness pitch.

### `red-line`
```ts
{
  variant: "red-line",
  title: string,
  subtitle: string,
  cells: Array<{ label: string; body: string }>,  // typically 4 cells
}
```
Dark-green band with gold left bar. Used for boundary / compliance / non-negotiables.

### `stats`
```ts
{
  variant: "stats",
  cells: Array<{ big: string; label: string }>,
  footnote?: string,
}
```
Green band with N centered stats. Used for breakeven, KPIs.

### `ask`
```ts
{
  variant: "ask",
  label: string,       // typically "ASK"
  amount: string,      // e.g. "種子輪 NT$ 300–500 萬"
  breakdown: string,   // e.g. "60% 行銷 / 30% 產品 / 10% 營運"
}
```
Green band with star + label + amount on left, breakdown on right.

---

# `InlineImage` (optional side image on `content` layout)

```ts
{
  src: string,
  alt?: string,
  position?: "left" | "right",  // default "right"
  widthPct?: number,            // percentage of canvas, default 40
  fit?: "cover" | "contain",    // default "cover"
}
```

---

# Validation

The dev server runs `Deck.parse(JSON.parse(deck.json))` on every request. If your edits fail validation, you'll see a Zod error in the browser. The most common mistakes:

- Forgetting to include `id` and `layout` on a page
- Putting a string where a `RichText` array is expected (or vice versa)
- Mismatched `footer_band.variant` and field shape
- Missing required field for a layout (e.g. `cells` on `image-grid`)

When in doubt, read `src/schema/deck.ts`.
