# paperdeck

> JSON-as-source 簡報框架 — 給用 AI agent 寫 deck 的人。

Decks live in one file: `deck.json`. Three ways to author it:

1. **Web editor** at `/d/:id/edit` — click text, change colors, drag image. Like Gamma but for files.
2. **AI agent** (Claude Code / Gemini CLI / Codex / Cursor) — describe what you want, agent writes JSON.
3. **VS Code** — open `deck.json`, edit, save. Live reload.

All three edit the same file. No round-trip, no plugin, no Adobe.

**Output**: HTML site, PDF (browser print), or editable `.pptx` (one click).

---

## 30-second start

```bash
git clone <this-repo> my-deck
cd my-deck
pnpm install
pnpm dev
```

→ open `http://localhost:3000` — you see the default G+ pitch deck.

→ click **✎ Edit** bottom-right — start editing.

→ click **PPT** top toolbar — download `default.pptx`.

---

## Three editing modes

### A. Web editor (any human, no install)

```
http://localhost:3000/d/default/edit
```

- **Click any text** → contenteditable, edit inline
- **Drag image** into a slide → auto-compressed + embedded
- **⌘V** to paste a screenshot
- **Design panel** (right rail) → color / font / size / alignment
- **Sidebar** (left rail) → all slides as thumbnails, drag to reorder
- **⌘Z / ⌘⇧Z** → undo / redo (100 steps)
- **+ 插入** (toolbar) → add new full-image / image-grid / side-image
- **PPT** (toolbar green button) → export `.pptx`
- **↓ JSON** → download current deck.json (for when you want to commit)

Anyone with the URL can edit. Edits live in their browser's localStorage. Real changes require re-deploy.

### B. AI agent (you have Claude Code / Gemini / Codex installed)

```bash
$ claude
> 幫我做一份關於茶藝品牌的 pitch deck
```

Agent reads `AGENTS.md` (or `CLAUDE.md` / `GEMINI.md`) and the skills in `.agents/skills/`. It knows:

- `deck.json` is source of truth
- 8 layouts available (`cover`, `content`, `story`, `two-col`, `numbered-list`, `traction`, `image`, `image-grid`)
- Don't touch renderer / editor / export code
- Match the Zod schema in `src/schema/deck.ts`

See `.agents/skills/` for the full skill set.

### C. Direct file edit

`deck.json` is human-readable. VS Code has JSON intellisense. Open it, edit, save — dev server reloads.

---

## 8 layouts

| Layout | When to use |
|---|---|
| `cover` | Big hero + subtitle |
| `content` | Heading + 3–5 bullets (optional side image) |
| `story` | 3–7 narrative lines |
| `two-col` | Solution vs Moat, before vs after |
| `numbered-list` | Revenue streams, steps, phases |
| `traction` | Progress + team + ASK |
| `image` | Full-bleed photo + caption |
| `image-grid` | 2 / 3 / 4 column gallery |

All 8 export cleanly to `.pptx` with editable text shapes (not images).

Detailed reference: `.agents/skills/deck-schema/SKILL.md`.

---

## Deploy

```bash
vercel
```

Vercel auto-detects Next.js. Done.

Anyone with the URL sees the deck. Anyone with `/edit` can play with the editor (changes stay in their browser).

To push **real** changes (so everyone sees them):
1. Edit `deck.json` locally → `git commit` → `git push` → Vercel auto-deploys
2. Or: edit in `/edit` mode → click **↓ JSON** → replace `deck.json` → commit + push

---

## Folder map

```
deck.json                     ← source of truth (edit this)
src/
  schema/deck.ts              ← Zod schema (1 source of truth for shape)
  renderer/                   ← React components that render JSON
  editor/                     ← the web editor (toolbar, sidebar, design panel)
  export/pptx.ts              ← walks deck.json → emits .pptx
AGENTS.md                     ← cross-agent guide
CLAUDE.md / GEMINI.md         ← symlinks to AGENTS.md
.agents/skills/               ← skill files (markdown, agent-agnostic)
  create-deck/SKILL.md
  deck-schema/SKILL.md
  export-pptx/SKILL.md
  apply-edits/SKILL.md
.claude/skills → .agents/skills  (mirror for Claude Code)
ARCHITECTURE.md               ← decisions log
```

---

## Tech stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind 4** for editor UI
- **Zod** for runtime schema validation
- **pptxgenjs** for `.pptx` export (client-side, no backend)
- **lz-string** for URL state compression
- **No database**, **no auth**, **no backend** — pure static deploy

Hosting: free Vercel subdomain works fine. Bring your own domain if you want.

---

## What this isn't

- Not a PowerPoint clone. We're a markup tool for people who like code.
- Not Gamma. Gamma is hosted + AI-first. We're file-first + agent-friendly.
- Not Reveal.js / Slidev. Those are dev-only. We have a web editor too.

What we are: the missing middle between code-first (open-slide / Slidev) and hosted-only (Gamma).

---

## Roadmap (not yet shipped)

- Selection-based text formatting toolbar (B / I / Color, PPT-style)
- Right-click context menu
- Speaker notes
- Slide sorter view
- Image crop UI (selection box → canvas crop)
- Font embedding in PPT export

PRs welcome once we go public.

---

MIT license (TBD when going public).
