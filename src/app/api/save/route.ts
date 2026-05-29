import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { Deck as DeckSchema } from "@/schema/deck";

/**
 * Dev-only endpoint: persists the in-browser edited deck back to deck.json.
 *
 * Refuses to run in production — in deployed mode, edits live in
 * localStorage and the user has to download + commit + redeploy.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Disk save disabled in production" },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = DeckSchema.safeParse(
    (body as { deck?: unknown })?.deck,
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Deck failed schema validation", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  const deckPath = path.join(process.cwd(), "deck.json");
  await fs.writeFile(
    deckPath,
    JSON.stringify(parsed.data, null, 2) + "\n",
    "utf-8",
  );

  return NextResponse.json({ ok: true });
}
