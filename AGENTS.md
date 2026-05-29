# paperdeck — Agent Guide

You are authoring **slides** in a paperdeck workspace. The source of truth is `deck.json` at the project root. The Next.js app reads it, renders it, and lets a human hand-edit via the browser at `/d/:id/edit`.

Your job: **edit `deck.json`** to scaffold decks, restructure content, or apply the user's intent. Don't touch the renderer code unless explicitly asked.

## Hard rules

- The deck lives in **`deck.json`**. It is the only source of truth.
- The schema is defined in `src/schema/deck.ts` (Zod). Any change to `deck.json` must pass schema validation — the dev server will throw a parse error otherwise. Read the schema file before adding new layouts or block shapes.
- Do **not** install new packages. Use only what's already in `package.json`.
- Do **not** edit `package.json`, `next.config.ts`, `tsconfig.json`, or files under `src/renderer/`, `src/editor/`, or `src/export/` unless the user explicitly asks for a renderer / editor change.
- Images: prefer importing via URL or base64 data URL. Don't add raw image files to the repo unless asked.
- Keep the deck's `meta.createdAt` as an ISO 8601 string. Don't bump it without reason.

## Which skill to use

- **Drafting a new deck or a new section** → use the `create-deck` skill. It walks scoping questions, then writes pages into `deck.json`.
- **Understanding the JSON shape, available layouts, or what fields go where** → consult the `deck-schema` skill. It is the canonical reference for what `deck.json` can contain.
- **Exporting a `.pptx`** → see `export-pptx`. Trigger from the web editor's PPT button, or programmatically via `src/export/pptx.ts`.
- **Applying inspector / pending edits from the web editor** → use `apply-edits`. (Only relevant once a real `_pending_edits` mechanism ships; see the skill for status.)

Skill files live under `.agents/skills/<skill-name>/SKILL.md` and (mirrored) `.claude/skills/<skill-name>/SKILL.md`.

## Project layout

```
deck.json                      ← source of truth (you edit this)
src/
  schema/deck.ts               ← Zod schema — must validate
  renderer/                    ← renders JSON → React (don't edit)
  editor/                      ← in-browser editor (don't edit)
  export/pptx.ts               ← walks JSON → emits .pptx
  app/
    page.tsx                   ← redirects / to /d/default
    d/[slug]/page.tsx          ← view mode
    d/[slug]/edit/page.tsx     ← edit mode (contenteditable)
    api/save/route.ts          ← (dev only) writes back to deck.json
public/assets/                 ← uploaded image files (when not base64)
.agents/skills/                ← cross-agent skills (you read these)
.claude/skills/                ← Claude Code mirror of the above
AGENTS.md                      ← this file
CLAUDE.md → AGENTS.md          ← symlink
GEMINI.md → AGENTS.md          ← symlink
```

## Layouts at a glance

`deck.json.pages[]` is a discriminated union on `layout`. Eight layouts are supported:

| layout            | for                              |
|-------------------|----------------------------------|
| `cover`           | Big hero title + subtitle + body |
| `content`         | Heading + bullet list            |
| `story`           | Narrative paragraphs             |
| `two-col`         | Compare left vs right            |
| `numbered-list`   | Ordered items (e.g. revenue)     |
| `traction`        | Progress + team card + ASK       |
| `image`           | Full-bleed image with caption    |
| `image-grid`      | 2 / 3 / 4 column image wall      |

Full field-by-field reference: see `deck-schema` skill.

## Style / aesthetic

- The default deck uses **forest green accent** + **Songti TC serif** for a Japanese-magazine editorial look.
- Emphasis runs (highlighted words) appear in the accent color. Use them sparingly — 1–2 emphasized phrases per bullet.
- Don't override `design.palette` unless the user is changing the deck's theme.

## After you edit `deck.json`

The dev server hot-reloads on file change. If `deck.json` fails schema validation, the user will see a Zod error in the browser. Re-read `src/schema/deck.ts` and adjust.

If the user is running `pnpm dev`, your edits are visible immediately at `localhost:3000/d/<deck.id>`.

## What you should NOT do

- Don't add inline CSS / classes to the rendered slides — the renderer owns presentation.
- Don't invent new layout types without the user's explicit ask + a schema update.
- Don't add features to the editor or renderer without an explicit ask.
- Don't write README / docs proactively; the user asks if they want one.
- Don't bump dependencies. The lockfile is set.

For deeper detail, read the matching skill in `.agents/skills/` before acting.
