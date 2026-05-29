# paperdeck — Architecture

> Last updated: 2026-05-29
> Status: pre-code, awaiting Boris approval

## Product vision

A slide framework that lets you:

1. **Init a project** with a CLI (`npx paperdeck init my-deck`)
2. **Have an AI agent author the deck** (Claude Code / Gemini CLI / Codex / Cursor — cross-agent)
3. **Hand-edit small things in the browser** when you don't want to ask the agent
4. **Share via URL** (deployed to Vercel — no backend needed)
5. **Export to HTML / PDF / PPTX** for whoever needs which format

The wedge open-slide doesn't fill:
- open-slide is React-code-as-source → hand-editing requires writing JSX
- Gamma is hosted-only → no agent / code workflow
- **paperdeck is JSON-as-source** → both agent and human can edit the same file safely

## Source of truth: `deck.json`

```json
{
  "id": "kebab-case-id",
  "version": 1,
  "meta": {
    "title": "G+ 賦力 · 戰國策決賽",
    "createdAt": "2026-05-29T00:00:00Z"
  },
  "design": {
    "palette": { "bg": "#F2F4EE", "text": "#1B1B1B", "accent": "#1F4D3D" },
    "fonts": {
      "display": "'Songti TC', 'Noto Serif TC', serif",
      "body": "'Songti TC', 'Noto Serif TC', serif"
    }
  },
  "pages": [
    {
      "id": "cover",
      "layout": "cover",
      "blocks": [
        { "type": "eyebrow", "text": "" },
        { "type": "hero", "text": "G+ 賦力" },
        { "type": "subtitle", "text": "銀髮到府健身媒合平台", "color": "accent" },
        { "type": "body", "text": "教練到家裡教,不是長輩去健身房。" },
        { "type": "footer-info", "left": "康延工作室(統編 92382259)", "right": "團隊:Boris · Leo · 宗銘" }
      ]
    }
  ]
}
```

Why JSON not React:
- **Two-way editable**: agent writes JSON, human edits JSON via UI, both safe
- **Schema constrains design space**: stops users (and agents) from going off-piste
- **Easy to traverse for export**: walking JSON to emit PPTX is straightforward; walking arbitrary JSX is not

## Block schema (v1)

Start with 8 block types — covers ~95% of pitch deck needs:

| type | required props | optional props |
|---|---|---|
| `eyebrow` | `zh`, `en` | `color` |
| `hero` | `text` | `size` (default 200), `weight` (default 900) |
| `heading` | `text` | `size` (default 76), `lineHeight` (default 1.3) |
| `subtitle` | `text` | `color` (text / muted / accent), `size` |
| `body` | `text` | `color`, `size`, `align` |
| `bar-bullet` | `text` | `emphasisRanges`: `[{start, end}]` for inline highlight |
| `divider` | — | `color`, `thickness` |
| `image` | `src` (url or local path) | `width`, `height`, `fit` (cover/contain) |
| `footer-info` | `left`, `right` | — |
| `band` | `variant` (dark/green/soft), `children` | — |

`children` for `band` is a nested `blocks` array. Bands handle the "highlight strip at bottom of page" pattern (e.g. `守住醫療紅線`, `$334 / 月50單 / Q1`).

Inline emphasis (highlighted words mid-sentence) handled via `emphasisRanges` rather than nested markup — easier to edit, easier to PPTX-export.

## Page layouts

Pre-defined layouts (just CSS positioning rules):

- `cover` — vertically centered, left-aligned, hero-sized
- `content` — section eyebrow top, heading below, body blocks, optional footer band
- `two-col` — eyebrow + heading top, 2-column body, optional footer band
- `numbered-list` — eyebrow + heading top, numbered rows (used for revenue streams)
- `traction` — eyebrow + heading, 2-col (left bullets + right team box), bottom band, centered vision tagline

Custom positioning later (Phase 3). For now constrained = predictable.

## File structure

```
my-deck/
├── deck.json                  ← source of truth
├── public/
│   └── assets/                ← user-uploaded images
├── src/
│   ├── app/                   ← Next.js 15 App Router
│   │   ├── page.tsx           ← /     redirects to /d/default
│   │   ├── d/[slug]/page.tsx  ← /d/:slug  view mode (renders deck)
│   │   ├── d/[slug]/edit/page.tsx  ← /d/:slug/edit  editor
│   │   └── api/
│   │       └── save/route.ts  ← (dev only) writes deck.json to disk
│   ├── renderer/              ← JSON → React components
│   │   ├── Deck.tsx
│   │   ├── Page.tsx
│   │   ├── blocks/
│   │   │   ├── Hero.tsx
│   │   │   ├── Heading.tsx
│   │   │   ├── BarBullet.tsx
│   │   │   └── ...
│   │   └── layouts/
│   ├── editor/                ← inline edit + side panel
│   │   ├── Editor.tsx
│   │   ├── BlockInspector.tsx
│   │   └── ...
│   ├── export/
│   │   ├── pptx.ts            ← pptxgenjs walker
│   │   └── pdf.ts             ← print-mode helper
│   └── schema/
│       └── deck.ts            ← TypeScript types + Zod runtime validation
├── AGENTS.md                  ← cross-agent entry (hard rules)
├── CLAUDE.md                  ← symlink → AGENTS.md
├── GEMINI.md                  ← symlink → AGENTS.md
├── .agents/skills/
│   ├── create-deck/SKILL.md
│   ├── deck-schema/SKILL.md
│   ├── export-pptx/SKILL.md
│   └── apply-edits/SKILL.md
├── .claude/skills/            ← (mirrors .agents/skills/ — Claude Code reads here too)
├── package.json
├── next.config.ts
├── tailwind.config.ts
└── README.md
```

## Three edit paths — same JSON

```
deck.json
   ↑ write
   ├── Agent (Claude/Gemini/Codex) — reads .agents/skills/ → edits JSON directly
   ├── Boris opens VS Code on deck.json → types edits → saves
   └── Web editor /edit → click text → contenteditable → save
        ├── Dev mode  → POST /api/save → writes deck.json on disk
        └── Prod mode → localStorage (Phase 1) / GitHub commit OAuth (Phase X)
```

## Dev vs prod editor behavior

| Action | Dev (`pnpm dev`) | Prod (Vercel deploy) |
|---|---|---|
| Open /edit | works | works |
| Type into block | live edit | live edit |
| Save | POST /api/save → writes `deck.json` | `localStorage.setItem('deck:<slug>', JSON)` |
| Reload | reads updated `deck.json` | reads localStorage if present, else falls back to bundled `deck.json` |
| Share URL | localhost (useless for sharing) | `paperdeck.app/d/<slug>` |
| Export modified JSON | n/a (already on disk) | "Download deck.json" button — user commits back to repo |

In prod mode, the **bundled deck.json is the canonical source**. localStorage edits are a "draft" layer. Until the user downloads + commits back to repo + re-deploys, their edits are local-only.

This is intentional for MVP. It means:
- Multiple viewers see the same bundled deck (consistent)
- Anyone can play with edits without affecting others
- Real changes require a deploy

Phase X future: add GitHub OAuth so /edit can commit back to the repo. Then live multi-user edits become possible.

## Routes

| URL | Purpose |
|---|---|
| `/` | Redirects to `/d/default` |
| `/d/[slug]` | View mode — full-canvas slide deck, arrow keys navigate, F enters fullscreen |
| `/d/[slug]/edit` | Editor — same canvas + side panel + click-to-edit |
| `/d/[slug]/export/pptx` | Triggers client-side pptxgenjs download |
| `/d/[slug]/export/json` | Downloads current localStorage / disk deck.json |
| `/api/save` | (dev only) writes deck.json |

`[slug]` is the deck id from `deck.json.id`. For MVP only one deck per project (slug = `default`). Multi-deck = Phase 3.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router | Boris already uses for G+ website; Vercel native |
| Styling | Tailwind | fast iteration on editor UI |
| Schema | Zod | runtime + TS type inference from one source |
| PPTX export | `pptxgenjs` | only mature client-side PPTX lib |
| State (editor) | React state + localStorage | no Redux/Zustand needed for one deck |
| Compression | `lz-string` | shrink localStorage / future URL-state |
| Deploy | Vercel | free tier, no backend needed |

**No backend**, **no DB**, **no auth** (Phase 0-2).

## Block rendering — 1920×1080 canvas

Same as open-slide:
- Fixed 1920×1080 canvas, CSS `transform: scale()` to fit viewport
- Absolute pixel values for fonts and spacing
- Layouts handle positioning declaratively (no flexbox spaghetti exposed to user)

Renderer reads a `block.type` and dispatches to the matching component. Each block component is tiny and pure (takes props → returns JSX).

## PPTX export strategy

**Phase 0 (week 1 — image PPT)**:
- Render each page in browser
- Use `html2canvas` (or similar) → PNG per page
- pptxgenjs: one `slide.addImage()` per page, full canvas

Output: not editable, but perfect visual fidelity. Ships fast. Validates demand.

**Phase 2 (week 3 — text-editable PPT)**:
- Walk `deck.json` blocks directly (skip DOM)
- Compute layout positions from layout type
- Emit one `pptx.addText()` per text block, one `addImage()` per image
- Hardcoded layout → reliable mapping for the 8 block types
- Font fallback: ship deck with embedded fonts (PPTX supports this)

Trade-off: only the schema-supported design space round-trips. Custom React (Phase X) wouldn't.

## Cross-agent skills

`AGENTS.md` is the entry. It says:
- Hard rules (don't touch `package.json`, don't add deps, don't bypass schema)
- Pointer to `.agents/skills/`

Skill files:

| Skill | When to invoke | Content |
|---|---|---|
| `create-deck` | "make a deck about X" | scoping questions → write `deck.json` from scratch |
| `deck-schema` | reference for "what blocks/layouts exist" | TS types + JSON examples |
| `export-pptx` | "I need a PPTX of this" | how to trigger `pnpm export:pptx <slug>` |
| `apply-edits` | "apply these inspector comments" | reads `_pending_edits` array in deck.json |

CLAUDE.md and GEMINI.md are symlinks to AGENTS.md so both agents pick it up automatically.

## Non-goals (intentional cuts for MVP)

- ❌ Auth — URL is permission. Add later if needed.
- ❌ Multi-deck dashboard — one deck per repo for now.
- ❌ Templates library — fork-the-repo is the "template" mechanism.
- ❌ Real-time collaboration — last write wins.
- ❌ In-browser AI assistant (chat-to-edit) — Phase 4+ if validated.
- ❌ Custom CSS / arbitrary React — schema constrains. Phase X may allow `custom` block with sandboxed JSX.
- ❌ Mobile editor — desktop only.
- ❌ `.key` (Keynote native) export — PPTX is good enough; Keynote imports PPTX.

## Risks / open questions

1. **PPTX font embedding** on Songti TC — Apple system font, may have licensing issues to embed. Fallback: render Songti as path-outlined SVG → PPTX. Phase 2 problem.
2. **localStorage capacity** — ~5MB typical. A 50-page deck with embedded images could blow this. Mitigation: store images as URLs, not base64.
3. **html2canvas + 中文字型** — known to render Chinese poorly in some configurations. May need Puppeteer at build time instead. Phase 0 risk.
4. **Vercel build time on init** — first `pnpm install` + Next.js build is slow. Init experience matters.

## Phase milestones (revised 2026-05-29)

| Phase | Deliverable | Estimate | Boris's calendar |
|---|---|---|---|
| 0 | Architecture doc + Next.js scaffold + JSON renderer (G+ deck demo) | 3 hrs | tonight |
| 1 | /edit mode (contenteditable + side panel + localStorage + download-JSON) | 6 hrs | weekend |
| 2a | PPT image-only export (html2canvas → 1 image per slide) — fallback | 1.5 hrs | next week |
| 2b | PPT text-editable export (walk JSON → addText/addImage with fixed layout coords) | 6-8 hrs | next week |
| 3 | Vercel deploy + 5 friends smoke test | 2 hrs | next week |
| 4 | Cross-agent skills (AGENTS.md, create-deck, deck-schema, export-pptx, apply-edits) | 3 hrs | next week |
| X | GitHub OAuth, multi-deck dashboard, AI chat, font embedding, custom layouts | ?? | post-validation |

**Total Phase 0-4: ~22 hours work, ~2-2.5 weeks calendar with parallel sessions.**

Text-editable PPT (Phase 2b) is tractable now because the constrained JSON schema means we walk known block types with fixed layout coordinates — not arbitrary React DOM. The 2-week estimate I made earlier was for the open-ended "any React → PPT" problem, which is genuinely much harder. With schema constraints, it's 6-8 hours.

## Decisions (Boris confirmed 2026-05-29)

- [x] Project name: **`paperdeck`**
- [x] Repo location: **`~/Desktop/paperdeck/`**
- [x] OSS timing: **private until Phase 4 ships**
- [x] Deploy: **`paperdeck.vercel.app`** (free Vercel subdomain — no custom domain spend)
- [x] License: deferred (decided when going public — likely MIT)
- [x] Phase 5 (text-editable PPT): **NOT postponed** — included in MVP as Phase 2b
- [x] Rosa-share flow: download JSON / PDF (both work) — no GitHub OAuth in MVP

---

Status: approved → executing Task #2 (scaffold Next.js).
