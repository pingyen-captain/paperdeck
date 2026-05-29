import fs from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { Editor } from "@/editor/Editor";
import { Deck as DeckSchema } from "@/schema/deck";

async function loadDeck() {
  const deckPath = path.join(process.cwd(), "deck.json");
  const raw = await fs.readFile(deckPath, "utf-8");
  return DeckSchema.parse(JSON.parse(raw));
}

export default async function EditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const deck = await loadDeck();
  if (deck.id !== slug) notFound();
  return <Editor initialDeck={deck} slug={slug} />;
}
