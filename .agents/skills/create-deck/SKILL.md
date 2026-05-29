---
name: create-deck
description: Draft a new deck end-to-end into `deck.json`. Walks scoping questions (topic, audience, page count, vibe), proposes a page structure, then writes the JSON. Triggers on phrases like "make me a deck about X", "draft pitch for Y", "scaffold a deck", "start a new presentation".
---

# Drafting a new deck

This skill turns "make me a deck about X" into a complete `deck.json` ready to render. It does not own the schema (read `deck-schema` for field reference) or the export pipeline (read `export-pptx` for that).

## Decision before you start

Ask the user **at most four scoping questions** in one turn — do not interrogate. Pick which apply:

1. **Topic & purpose** — what's the deck for? (pitch / lecture / internal review / share work / etc.)
2. **Page budget** — rough length? Default 6–10 pages.
3. **Visual register** — keep the default forest-green Songti TC look, or change palette / fonts?
4. **Story spine** — single narrative thread, or a section-by-section dump?

If the user has already given the topic in the prompt, skip Q1.

## Page-structure heuristic

For a pitch deck (the default use case), the canonical spine is:

1. `cover` — name + tagline + team
2. `content` (or `story`) — Problem ("why this matters")
3. `story` — Founder's why / origin (optional, but high-conversion)
4. `two-col` — Solution + Moat
5. `numbered-list` — Business model / revenue lines
6. `traction` — Progress + team + ASK + Vision

For a lecture / explainer, swap traction → final `content` with key takeaways.

For a portfolio / case study, lean on `image` and `image-grid`.

## Writing rules (don't break editorial voice)

- Hero on `cover` is 6–10 characters / 2–3 words. Not a sentence.
- Headings on `content` / `two-col` are **statements**, not labels. "486 萬長者需要運動,卻出不了門" > "市場分析".
- Bullets use `RichText` (`{ text: ... }[]`). 1–2 emphasized runs per bullet, not 5. Less is more.
- Story `lines` are one breath each. Three to seven lines per page.
- Numbered-list `items` have a short title + one explanatory sentence in `body`.
- Do not invent statistics or quotes. If the user hasn't provided a number, leave the cell as a placeholder string like `"(待補)"` and tell them which cells need real data.

## Process

1. **Scope** — ask the questions above, or skip if the prompt is rich.
2. **Plan** — write a one-line summary of each page (page 1: cover, page 2: …). Share with the user **before** writing JSON. Pause for their nod.
3. **Write** — produce a single `deck.json` (with `id` = a kebab-case slug derived from the topic, `version: 1`, `meta.title` set, `meta.createdAt` = current ISO string, `design` keeping defaults unless told otherwise, and `pages` filled).
4. **Validate mentally** — every page must satisfy its layout's discriminated-union shape per `src/schema/deck.ts`. Read that file before writing if you're unsure.
5. **Hand off** — tell the user: where the file is, how to view it (`pnpm dev` → `http://localhost:3000/`), and which cells you marked as "(待補)".

## Anti-patterns

- Don't make every page a `content` layout. Layout variety = visual rhythm.
- Don't put more than 5 bullets on one page.
- Don't emphasize ("emphasis: true") more than ~20% of a bullet's words.
- Don't write paragraphs in `body` — they belong in `story` `lines`.
- Don't replace the entire `design` object. Only override individual fields the user asked about.
- Don't add new layout types. If the existing eight don't fit, fall back to `content` and mention it.

## Worked starter snippet

```jsonc
{
  "id": "my-pitch",
  "version": 1,
  "meta": { "title": "My Pitch", "createdAt": "2026-05-29T10:00:00Z" },
  "design": { /* keep defaults — see deck-schema */ },
  "pages": [
    {
      "id": "cover",
      "layout": "cover",
      "hero": "Brand Name",
      "subtitle": "一句話定位",
      "body": "為誰、解決什麼。",
      "footer_left": "團隊",
      "footer_right": "(統編 / 日期)"
    }
    // ... more pages
  ]
}
```

Read `deck-schema` for the full field list per layout.
