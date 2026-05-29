---
name: export-pptx
description: How paperdeck turns `deck.json` into a `.pptx` file. Triggered by the editor's PPT button or the underlying `exportDeckToPptx(deck)` API. Read this before touching `src/export/pptx.ts` or debugging export quirks. Triggers on phrases like "export to PowerPoint", "pptx output broken", "convert to keynote", "deck won't open in PPT".
---

# PPTX export

paperdeck ships a client-side `.pptx` exporter that walks `deck.json` and emits one PowerPoint slide per page. The result is **text-editable** — every text frame becomes an editable shape in PPT / Keynote, not a flattened image.

Source: `src/export/pptx.ts`. Library: `pptxgenjs` (already in `package.json`, don't add).

## How a user triggers it

- **Editor UI**: click the green "PPT" button in the top toolbar. Downloads `<deck.id>.pptx`.
- **Programmatic**: `import { exportDeckToPptx } from "@/export/pptx"` and call `await exportDeckToPptx(deck)`.

There's no CLI / npm script; export is browser-only because it depends on the DOM environment (file download via `pres.writeFile`).

## Coordinate system

- Slide preset: `LAYOUT_WIDE` → 13.333 × 7.5 inches (16:9, PowerPoint widescreen).
- Design canvas: 1920 × 1080 px.
- Conversion: `PX_TO_IN = 13.333 / 1920` (≈ 0.00694). Helper `inn(px)` returns inches.
- Font conversion: `PX_TO_PT = (13.333 × 72) / 1920` (≈ 0.5). Helper `pt(px)` returns points.

Every layout positions text/shapes using **the same pixel coordinates** as the React renderer. If a renderer position changes (say, content heading moves from y=160 to y=180), update the corresponding exporter to stay in sync.

## Per-layout export functions

| Function              | Layout          | Notes |
|-----------------------|-----------------|-------|
| `exportCover`         | `cover`         | Accent bar + hero + subtitle + body + footer |
| `exportContent`       | `content`       | Eyebrow + heading + bar bullets + footer band |
| `exportStory`         | `story`         | Eyebrow + lines (emphasis as accent) + footnote |
| `exportTwoCol`        | `two-col`       | Eyebrow + heading + subtitle + 2 cols + footer band |
| `exportNumberedList`  | `numbered-list` | Eyebrow + heading + items + bottom divider + footer band |
| `exportTraction`      | `traction`      | Eyebrow + heading + 2 cols + footer band + vision |
| `exportImage`         | `image`         | Full-bleed image + caption strip |
| `exportImageGrid`     | `image-grid`    | Heading + N-column grid of images |

`addFooterBand` dispatches on `variant` to draw `why-now` / `red-line` / `stats` / `ask`.

## Inline emphasis

`RichText` runs become a pptxgenjs `TextProps[]` array via `richToTextRuns()`. Each emphasized run gets `{ color: accent, bold: true }` per-run options. PPT preserves this as inline formatting — the user can re-edit the same emphasis in PowerPoint.

## Multi-line headings

`pptxgenjs` does not reliably honor `\n` in a plain string. Headings with `\n` are split into `TextProps` with `breakLine: true` via the `multiline()` helper. Use it whenever a string might contain `\n`.

## Images

- `data:` URLs → passed as `addImage({ data: src })`. Embedded into the PPTX as base64. Inflates file size.
- `http(s):` URLs → passed as `addImage({ path: src })`. PowerPoint downloads on first open; may fail offline.

There's no upload/compression step at export time — compression happens in the editor (`src/editor/imageUtils.ts`) when the user picks a file.

## Font fidelity

The exporter sets `fontFace: "Songti TC"` everywhere by default. If the viewer's machine doesn't have Songti TC, PowerPoint substitutes a default fallback (often a generic CJK serif). The look is preserved on macOS Keynote and Windows PowerPoint with East Asian font packs; everywhere else it falls back.

**To improve fidelity** (future work, not yet implemented):
1. Pull `design.fonts.display` / `design.fonts.body` and parse the first CSS family.
2. Use pptxgenjs theme fonts API to embed.

If the user complains about wrong fonts after export, that's almost always a missing-on-viewer-machine issue, not a bug.

## When something looks wrong in PPT

Common causes:

| Symptom                               | Likely cause                                      |
|---------------------------------------|---------------------------------------------------|
| All text huge, overlapping            | `PX_TO_PT` wrong constant (should be ≈ 0.5)       |
| Heading on one line, should be two    | Forgot to wrap with `multiline()`                 |
| Emphasis runs not green               | `richToTextRuns` not used, or accent hex wrong    |
| Image missing                         | `data:` URL too long → check `src` is < 10MB      |
| Box clips text                        | `h: inn(...)` value too small; bump it            |
| Footer band overlaps bullets          | Bullets ran past expected cursor; reduce bullet count or footer band y |

## When adding a new layout

If you add a new layout to `src/schema/deck.ts`:

1. Add a `case` to the `switch` in `exportDeckToPptx`.
2. Write a corresponding `exportXxx` function following the existing pattern (inches via `inn`, points via `pt`).
3. Match the React renderer's coordinates as closely as possible.

## Anti-patterns

- ❌ Don't call `addText` with a plain `\n`-containing string for headings — use `multiline()`.
- ❌ Don't hardcode hex colors — pull from `design.palette` via `hex()`.
- ❌ Don't add new fonts without a corresponding `design.fonts` update.
- ❌ Don't switch `pres.layout` to anything other than `LAYOUT_WIDE` without updating all `inn()` callers — the conversion factor depends on slide width.
