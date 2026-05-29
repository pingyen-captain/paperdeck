"use client";

import { useState } from "react";
import type { Deck as DeckType, Page } from "@/schema/deck";
import { EditorContext } from "./EditorContext";
import {
  ContentLayout,
  CoverLayout,
  NumberedListLayout,
  StoryLayout,
  TractionLayout,
  TwoColLayout,
} from "@/renderer/layouts";
import { ImageLayout } from "@/renderer/ImageLayout";
import { ImageGridLayout } from "@/renderer/ImageGridLayout";

const SIDEBAR_WIDTH = 240;
const THUMB_WIDTH = 200;
const THUMB_HEIGHT = (THUMB_WIDTH * 1080) / 1920;
const SCALE = THUMB_WIDTH / 1920;

export function Sidebar({
  deck,
  pageIdx,
  setPageIdx,
  moveItem,
  collapsed,
  setCollapsed,
}: {
  deck: DeckType;
  pageIdx: number;
  setPageIdx: (n: number) => void;
  moveItem: (arrayPath: (string | number)[], from: number, to: number) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}) {
  const [dragSrc, setDragSrc] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        title="展開縮圖列"
        style={{
          position: "fixed",
          left: 12,
          top: 70,
          zIndex: 90,
          width: 36,
          height: 36,
          borderRadius: 8,
          border: "1px solid rgba(0,0,0,0.08)",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
          cursor: "pointer",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
          fontSize: 16,
          color: "#1B1B1B",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        ☰
      </button>
    );
  }

  return (
    <aside
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        width: SIDEBAR_WIDTH,
        background: "#FAFAF7",
        borderRight: "1px solid rgba(0,0,0,0.06)",
        overflowY: "auto",
        padding: "70px 0 24px",
        zIndex: 90,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px 12px",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#666",
          textTransform: "uppercase",
        }}
      >
        <span>{deck.pages.length} 頁</span>
        <button
          onClick={() => setCollapsed(true)}
          title="收起"
          style={{
            background: "transparent",
            border: "none",
            color: "#666",
            cursor: "pointer",
            fontSize: 14,
            padding: 4,
          }}
        >
          ◀
        </button>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          padding: "0 16px",
        }}
      >
        {deck.pages.map((page, i) => {
          const isActive = i === pageIdx;
          const isDropTarget = dragOver === i && dragSrc !== null && dragSrc !== i;
          return (
            <div
              key={page.id + i}
              draggable
              onDragStart={() => setDragSrc(i)}
              onDragEnd={() => {
                setDragSrc(null);
                setDragOver(null);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragSrc !== null && dragSrc !== i) setDragOver(i);
              }}
              onDragLeave={() => {
                if (dragOver === i) setDragOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragSrc !== null && dragSrc !== i) {
                  moveItem(["pages"], dragSrc, i);
                  if (pageIdx === dragSrc) setPageIdx(i);
                  else if (
                    dragSrc < pageIdx &&
                    i >= pageIdx
                  ) {
                    setPageIdx(pageIdx - 1);
                  } else if (dragSrc > pageIdx && i <= pageIdx) {
                    setPageIdx(pageIdx + 1);
                  }
                }
                setDragSrc(null);
                setDragOver(null);
              }}
              onClick={() => setPageIdx(i)}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
                padding: 6,
                borderRadius: 8,
                cursor: dragSrc !== null ? "grabbing" : "grab",
                background: isActive ? "rgba(31,77,61,0.1)" : "transparent",
                border: isDropTarget
                  ? "2px solid #1F4D3D"
                  : isActive
                    ? "1px solid rgba(31,77,61,0.4)"
                    : "1px solid transparent",
                position: "relative",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: isActive ? "#1F4D3D" : "#8A8A8A",
                  fontWeight: isActive ? 700 : 500,
                  width: 18,
                  paddingTop: 4,
                  textAlign: "right",
                  flexShrink: 0,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <Thumbnail page={page} pageIdx={i} design={deck.design} />
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function Thumbnail({
  page,
  pageIdx,
  design,
}: {
  page: Page;
  pageIdx: number;
  design: DeckType["design"];
}) {
  return (
    <EditorContext.Provider
      value={{
        editable: false,
        update: () => {},
        insertAt: () => {},
        removeAt: () => {},
        moveItem: () => {},
        replaceDeck: () => {},
      }}
    >
      <div
        style={{
          width: THUMB_WIDTH,
          height: THUMB_HEIGHT,
          background: design.palette.bg,
          borderRadius: 4,
          overflow: "hidden",
          position: "relative",
          flexShrink: 0,
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: `scale(${SCALE})`,
            transformOrigin: "top left",
          }}
        >
          <PageRender page={page} pageIdx={pageIdx} design={design} />
        </div>
      </div>
    </EditorContext.Provider>
  );
}

function PageRender({
  page,
  pageIdx,
  design,
}: {
  page: Page;
  pageIdx: number;
  design: DeckType["design"];
}) {
  switch (page.layout) {
    case "cover":
      return <CoverLayout page={page} pageIdx={pageIdx} design={design} />;
    case "content":
      return <ContentLayout page={page} pageIdx={pageIdx} design={design} />;
    case "story":
      return <StoryLayout page={page} pageIdx={pageIdx} design={design} />;
    case "two-col":
      return <TwoColLayout page={page} pageIdx={pageIdx} design={design} />;
    case "numbered-list":
      return (
        <NumberedListLayout page={page} pageIdx={pageIdx} design={design} />
      );
    case "traction":
      return <TractionLayout page={page} pageIdx={pageIdx} design={design} />;
    case "image":
      return <ImageLayout page={page} pageIdx={pageIdx} design={design} />;
    case "image-grid":
      return (
        <ImageGridLayout page={page} pageIdx={pageIdx} design={design} />
      );
  }
}

export const SIDEBAR_WIDTH_VALUE = SIDEBAR_WIDTH;
