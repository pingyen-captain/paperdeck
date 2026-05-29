---
name: apply-edits
description: Apply text / structural edits the user describes ("change page 3 heading to X", "add a fourth bullet to the problem page", "swap two-col left and right"). Operates by reading `deck.json`, computing the path, and writing the new value. Triggers on phrases like "edit page N", "change the heading", "add a bullet", "fix the typo", "move bullets around".
---

# Applying edits to `deck.json`

This skill exists for the common case where the user describes a change in natural language and expects you to make it in `deck.json` without them re-typing JSON.

## Process

1. **Read `deck.json` first.** Don't guess at field names — paths matter.
2. **Locate the page** by `id`, by position ("page 3"), or by content ("the problem page").
3. **Make the edit.** Use the smallest possible change — only the fields the user mentioned. Don't reformat the whole file.
4. **Re-read** the touched page section to confirm.
5. **Report back** in one sentence: what changed, on which page.

## Common edit patterns

### Change a heading
```jsonc
// before
{ "id": "problem", "layout": "content", "heading": "Old heading", ... }
// after
{ "id": "problem", "layout": "content", "heading": "New heading", ... }
```

### Add a bullet
Append to `bullets` array. New element is `RichText` — at minimum `[{ "text": "..." }]`.

### Add emphasis to part of a bullet
Split the existing single-text run into multiple runs. Example:
```jsonc
// before
"bullets": [
  [{ "text": "台灣每年成長 30%" }]
]
// after
"bullets": [
  [
    { "text": "台灣每年成長 " },
    { "text": "30%", "emphasis": true }
  ]
]
```

### Swap two-col left and right
Swap `col_left` and `col_right` objects whole. Update the `star` flag too if it should move.

### Reorder pages
Move the page object inside `pages[]` to the new index. Don't change the page's `id`.

### Change accent color
Update `design.palette.accent` only. Don't touch other palette values unless the user asked.

### Insert a new page between two existing ones
Build a blank page using the right layout shape (see `deck-schema`), then `splice()` it into `pages` at the right index. `id` should be unique kebab-case (use the topic, not "new-page-1").

## What to verify before saving

- All required fields per the layout's discriminated-union case are present.
- `RichText` arrays are arrays of `{ text, emphasis? }` objects, not strings.
- `footer_band.variant` matches the rest of the band's fields.
- Image `src` values are either `data:` URLs or `http(s):` URLs (not local paths).
- `meta.createdAt` unchanged unless the user asked to bump it.

## When to push back

- The user asks to "make page 3 prettier" — too vague. Ask which specific element to change.
- The user asks for a new layout type ("add a chart / table") — pause. We don't have one. Either fall back to `content` or `image` (screenshot of a chart), or surface the gap.
- The user asks to apply a wholesale design change ("make it look like X") — that's the `design` panel's job. Point them at the editor.

## Anti-patterns

- ❌ Don't reformat the entire `deck.json` (causes huge diffs). Touch only what changed.
- ❌ Don't drop fields you don't recognize — they may have been added since you read the schema. Re-read `src/schema/deck.ts`.
- ❌ Don't sort `bullets` alphabetically or "fix" the user's wording. They're the editorial owner.

## Pending: the `_pending_edits` mechanism

The roadmap includes a `_pending_edits` array that the editor can populate when the user marks comments in the inspector. Right now that's not implemented — text edits already write through `setAtPath` directly. If a future version adds inspector comments, this skill will own resolving them.
