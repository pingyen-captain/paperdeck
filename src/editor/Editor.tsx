"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Deck as DeckType } from "@/schema/deck";
import { Deck } from "@/renderer/Deck";
import { EditorContext, setAtPath, spliceAtPath } from "./EditorContext";
import { Toolbar } from "./Toolbar";
import { DesignPanel } from "./DesignPanel";
import { Sidebar } from "./Sidebar";
import { makeBlankPage } from "./blanks";
import { exportDeckToPptx } from "@/export/pptx";

const LS_KEY = (slug: string) => `paperdeck:draft:${slug}`;
const SAVE_DEBOUNCE_MS = 500;
const HISTORY_CAP = 100;

type SaveState = "idle" | "saving" | "saved" | "error";
type HistoryState = { items: DeckType[]; idx: number };

export function Editor({
  initialDeck,
  slug,
}: {
  initialDeck: DeckType;
  slug: string;
}) {
  const [history, setHistory] = useState<HistoryState>({
    items: [initialDeck],
    idx: 0,
  });
  const deck = history.items[history.idx];
  const canUndo = history.idx > 0;
  const canRedo = history.idx < history.items.length - 1;

  const [pageIdx, setPageIdx] = useState(0);
  const currentPage = deck.pages[pageIdx];
  const currentSupportsSideImage = currentPage?.layout === "content";

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [designPanelOpen, setDesignPanelOpen] = useState(false);
  const leftReserve = sidebarCollapsed ? 0 : 240;
  const rightReserve = designPanelOpen ? 340 : 0;

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY(slug));
      if (raw) {
        const parsed = JSON.parse(raw);
        setHistory({ items: [parsed], idx: 0 });
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, [slug]);

  // Persist on every deck change
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveState("saving");
    saveTimer.current = setTimeout(async () => {
      try {
        localStorage.setItem(LS_KEY(slug), JSON.stringify(deck));
        if (process.env.NODE_ENV !== "production") {
          await fetch("/api/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ deck }),
          });
        }
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, SAVE_DEBOUNCE_MS);
  }, [deck, slug, hydrated]);

  // ─── history-aware mutators ─────────────────────────────────────────────

  const commit = useCallback((mutator: (d: DeckType) => DeckType) => {
    setHistory((s) => {
      const current = s.items[s.idx];
      const next = mutator(current);
      if (next === current) return s;
      const trimmed = s.items.slice(0, s.idx + 1);
      trimmed.push(next);
      const capped =
        trimmed.length > HISTORY_CAP ? trimmed.slice(-HISTORY_CAP) : trimmed;
      return { items: capped, idx: capped.length - 1 };
    });
  }, []);

  const update = useCallback(
    (path: (string | number)[], value: unknown) => {
      commit((d) => setAtPath(d, path, value));
    },
    [commit],
  );

  const insertAt = useCallback(
    (arrayPath: (string | number)[], idx: number, value: unknown) => {
      commit((d) => spliceAtPath(d, arrayPath, idx, 0, value));
    },
    [commit],
  );

  const removeAt = useCallback(
    (arrayPath: (string | number)[], idx: number) => {
      commit((d) => spliceAtPath(d, arrayPath, idx, 1));
    },
    [commit],
  );

  const moveItem = useCallback(
    (arrayPath: (string | number)[], from: number, to: number) => {
      commit((d) => {
        const arr = (function get(o: unknown, p: (string | number)[]) {
          let c: unknown = o;
          for (const s of p) {
            if (Array.isArray(c)) c = c[typeof s === "number" ? s : Number(s)];
            else if (c && typeof c === "object")
              c = (c as Record<string, unknown>)[String(s)];
          }
          return c;
        })(d, arrayPath);
        if (!Array.isArray(arr)) return d;
        const next = [...arr];
        if (to < 0 || to >= next.length) return d;
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        return setAtPath(d, arrayPath, next);
      });
    },
    [commit],
  );

  const replaceDeck = useCallback(
    (next: unknown) => {
      commit(() => next as DeckType);
    },
    [commit],
  );

  // ─── undo / redo ────────────────────────────────────────────────────────

  const undo = useCallback(() => {
    setHistory((s) => (s.idx > 0 ? { ...s, idx: s.idx - 1 } : s));
  }, []);
  const redo = useCallback(() => {
    setHistory((s) =>
      s.idx < s.items.length - 1 ? { ...s, idx: s.idx + 1 } : s,
    );
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      // ignore when user is editing text inline
      const target = e.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      if (e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key === "z" && e.shiftKey) || e.key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, redo]);

  // ─── reset / download ───────────────────────────────────────────────────

  const reset = useCallback(() => {
    if (!confirm("捨棄所有本地草稿和 undo 歷史,還原成 deck.json?")) return;
    localStorage.removeItem(LS_KEY(slug));
    setHistory({ items: [initialDeck], idx: 0 });
  }, [initialDeck, slug]);

  // ─── insert quick actions (top toolbar) ─────────────────────────────────

  const insertImagePage = useCallback(() => {
    const blank = makeBlankPage("image");
    insertAt(["pages"], pageIdx + 1, blank);
    setPageIdx(pageIdx + 1);
  }, [insertAt, pageIdx]);

  const insertImageGridPage = useCallback(() => {
    const blank = makeBlankPage("image-grid");
    insertAt(["pages"], pageIdx + 1, blank);
    setPageIdx(pageIdx + 1);
  }, [insertAt, pageIdx]);

  const insertSideImage = useCallback(() => {
    if (currentPage?.layout !== "content") return;
    update(["pages", pageIdx, "image"], {
      src: "",
      position: "right",
      widthPct: 40,
      fit: "cover",
    });
  }, [currentPage, pageIdx, update]);

  const exportPptx = useCallback(async () => {
    try {
      await exportDeckToPptx(deck);
    } catch (e) {
      console.error(e);
      alert("匯出 PPT 失敗,看 console。");
    }
  }, [deck]);

  const downloadJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(deck, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deck.id}.deck.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [deck]);

  return (
    <EditorContext.Provider
      value={{
        editable: true,
        update,
        insertAt,
        removeAt,
        moveItem,
        replaceDeck,
      }}
    >
      <Toolbar
        title={deck.meta.title}
        slug={slug}
        saveState={saveState}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onReset={reset}
        onDownload={downloadJson}
        onInsertImage={insertImagePage}
        onInsertImageGrid={insertImageGridPage}
        onInsertSideImage={insertSideImage}
        currentLayoutSupportsSideImage={currentSupportsSideImage}
        onExportPptx={exportPptx}
      />
      <Sidebar
        deck={deck}
        pageIdx={pageIdx}
        setPageIdx={setPageIdx}
        moveItem={moveItem}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      <DesignPanel
        design={deck.design}
        open={designPanelOpen}
        setOpen={setDesignPanelOpen}
      />
      <div
        style={{
          position: "fixed",
          inset: 0,
          paddingLeft: leftReserve,
          paddingRight: rightReserve,
          transition: "padding 0.18s",
        }}
      >
        <Deck deck={deck} pageIdx={pageIdx} onPageIdxChange={setPageIdx} />
      </div>
    </EditorContext.Provider>
  );
}
