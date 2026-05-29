"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Deck as DeckType, Page } from "@/schema/deck";
import { useEditor } from "@/editor/EditorContext";
import { LAYOUT_LABELS, type LayoutKind, makeBlankPage } from "@/editor/blanks";
import { Icon } from "@/editor/Icon";
import { Canvas } from "./Canvas";
import {
  ContentLayout,
  CoverLayout,
  NumberedListLayout,
  StoryLayout,
  TractionLayout,
  TwoColLayout,
} from "./layouts";
import { ImageLayout } from "./ImageLayout";
import { ImageGridLayout } from "./ImageGridLayout";

export function Deck({
  deck,
  pageIdx: controlledIdx,
  onPageIdxChange,
}: {
  deck: DeckType;
  pageIdx?: number;
  onPageIdxChange?: (n: number) => void;
}) {
  const [uncontrolledIdx, setUncontrolledIdx] = useState(0);
  const idx = controlledIdx ?? uncontrolledIdx;
  const total = deck.pages.length;

  const setIdx = useCallback(
    (n: number) => {
      if (onPageIdxChange) onPageIdxChange(n);
      else setUncontrolledIdx(n);
    },
    [onPageIdxChange],
  );

  const next = useCallback(
    () => setIdx(Math.min(idx + 1, total - 1)),
    [idx, total, setIdx],
  );
  const prev = useCallback(
    () => setIdx(Math.max(idx - 1, 0)),
    [idx, setIdx],
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === "PageDown" ||
        e.key === " "
      ) {
        e.preventDefault();
        next();
      } else if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp" ||
        e.key === "PageUp"
      ) {
        e.preventDefault();
        prev();
      } else if (e.key === "f" || e.key === "F") {
        document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev]);

  const page = deck.pages[idx];
  const design = deck.design;

  return (
    <>
      <Canvas bg={design.palette.bg} fontFamily={design.fonts.body}>
        {page.layout === "cover" && (
          <CoverLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "content" && (
          <ContentLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "story" && (
          <StoryLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "two-col" && (
          <TwoColLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "numbered-list" && (
          <NumberedListLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "traction" && (
          <TractionLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "image" && (
          <ImageLayout page={page} pageIdx={idx} design={design} />
        )}
        {page.layout === "image-grid" && (
          <ImageGridLayout page={page} pageIdx={idx} design={design} />
        )}
      </Canvas>
      <PageHud
        current={idx + 1}
        total={total}
        onPrev={prev}
        onNext={next}
        accent={design.palette.accent}
        slug={deck.id}
        pages={deck.pages}
        idx={idx}
        setIdx={setIdx}
      />
    </>
  );
}

function PageHud({
  current,
  total,
  onPrev,
  onNext,
  accent,
  slug,
  pages,
  idx,
  setIdx,
}: {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  accent: string;
  slug: string;
  pages: Page[];
  idx: number;
  setIdx: (n: number) => void;
}) {
  const { editable } = useEditor();
  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "10px 18px",
        background: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(8px)",
        borderRadius: 999,
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        fontSize: 14,
        fontFamily: "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        color: "#1B1B1B",
        userSelect: "none",
        zIndex: 100,
      }}
    >
      <button
        onClick={onPrev}
        aria-label="prev"
        style={hudBtn(accent, current === 1)}
        disabled={current === 1}
      >
        ←
      </button>
      <span style={{ minWidth: 50, textAlign: "center", letterSpacing: 1 }}>
        {String(current).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
      <button
        onClick={onNext}
        aria-label="next"
        style={hudBtn(accent, current === total)}
        disabled={current === total}
      >
        →
      </button>
      {editable && (
        <PageOps
          accent={accent}
          pages={pages}
          idx={idx}
          setIdx={setIdx}
        />
      )}
      {!editable && (
        <>
          <span
            style={{
              width: 1,
              height: 16,
              background: "rgba(0,0,0,0.15)",
              marginLeft: 6,
            }}
          />
          <Link
            href={`/d/${slug}/edit`}
            style={{
              textDecoration: "none",
              color: accent,
              fontWeight: 600,
              fontSize: 13,
              padding: "4px 10px",
              borderRadius: 999,
              border: `1px solid ${accent}40`,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
            title="切到編輯模式"
          >
            <Icon name="edit" size={12} />
            <span>Edit</span>
          </Link>
        </>
      )}
    </div>
  );
}

function PageOps({
  accent,
  pages,
  idx,
  setIdx,
}: {
  accent: string;
  pages: Page[];
  idx: number;
  setIdx: (n: number) => void;
}) {
  const { insertAt, removeAt } = useEditor();
  const [showPicker, setShowPicker] = useState(false);

  const addPage = (layout: LayoutKind) => {
    const blank = makeBlankPage(layout);
    insertAt(["pages"], idx + 1, blank);
    setIdx(idx + 1);
    setShowPicker(false);
  };

  const duplicatePage = () => {
    const copy = structuredClone(pages[idx]);
    copy.id = `${copy.id}-copy-${Date.now().toString(36)}`;
    insertAt(["pages"], idx + 1, copy);
    setIdx(idx + 1);
  };

  const deletePage = () => {
    if (pages.length <= 1) {
      alert("至少要保留 1 頁");
      return;
    }
    if (!confirm(`刪除第 ${idx + 1} 頁?`)) return;
    if (idx === pages.length - 1) setIdx(idx - 1);
    removeAt(["pages"], idx);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, position: "relative" }}>
      <span
        style={{
          width: 1,
          height: 16,
          background: "rgba(0,0,0,0.15)",
          marginLeft: 6,
        }}
      />
      <button
        onClick={() => setShowPicker((v) => !v)}
        style={hudBtn(accent, false)}
        title="新增頁面"
      >
        <Icon name="plus" size={14} />
      </button>
      <button
        onClick={duplicatePage}
        style={hudBtn(accent, false)}
        title="複製這頁"
      >
        <Icon name="duplicate" size={13} />
      </button>
      <button
        onClick={deletePage}
        style={{ ...hudBtn(accent, false), background: "#A23A3A" }}
        title="刪除這頁"
      >
        <Icon name="trash" size={13} />
      </button>
      {showPicker && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 12px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
            padding: 8,
            minWidth: 240,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            zIndex: 200,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "#8A8A8A",
              padding: "6px 10px",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
              marginBottom: 4,
            }}
          >
            選 layout 加在第 {idx + 1} 頁之後
          </div>
          {(Object.keys(LAYOUT_LABELS) as LayoutKind[]).map((k) => (
            <button
              key={k}
              onClick={() => addPage(k)}
              style={{
                textAlign: "left",
                padding: "8px 12px",
                background: "transparent",
                border: "none",
                borderRadius: 4,
                fontSize: 13,
                color: "#1B1B1B",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(31,77,61,0.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              {LAYOUT_LABELS[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function hudBtn(accent: string, disabled: boolean): React.CSSProperties {
  return {
    width: 32,
    height: 32,
    borderRadius: "50%",
    border: "none",
    background: disabled ? "#E5E5E5" : accent,
    color: "#fff",
    cursor: disabled ? "default" : "pointer",
    fontSize: 16,
    opacity: disabled ? 0.4 : 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    lineHeight: 1,
  };
}
