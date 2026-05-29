"use client";

import { useCallback, useRef, useState } from "react";
import type { Page, Design } from "@/schema/deck";
import { useEditor, type Path } from "@/editor/EditorContext";
import { EditableText } from "@/editor/EditableText";
import {
  extractImageFromTransfer,
  fileToCompressedDataUrl,
} from "@/editor/imageUtils";
import { Eyebrow, fill } from "./primitives";
import { getTextAlign, ts } from "./designTokens";

type ImageGridT = Extract<Page, { layout: "image-grid" }>;

export function ImageGridLayout({
  page,
  pageIdx,
  design,
}: {
  page: ImageGridT;
  pageIdx: number;
  design: Design;
}) {
  const { editable, update, insertAt, removeAt } = useEditor();
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];

  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "60px 80px 60px",
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {(page.eyebrow_zh || page.eyebrow_en || editable) && (
        <Eyebrow
          zh={page.eyebrow_zh}
          en={page.eyebrow_en}
          accent={p.accent}
          pagePath={pp}
        />
      )}

      {(page.heading || editable) && (
        <h2
          style={{
            fontFamily: design.fonts.display,
            fontSize: ts(design, "heading") * 0.7,
            fontWeight: 900,
            margin: 0,
            lineHeight: 1.2,
            textAlign: getTextAlign(design),
          }}
        >
          <EditableText
            path={[...pp, "heading"]}
            value={page.heading ?? ""}
            placeholder="(可選標題)"
          />
        </h2>
      )}

      {editable && (
        <ColumnsControl
          current={page.columns}
          onChange={(n) => update([...pp, "columns"], n)}
        />
      )}

      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: `repeat(${page.columns}, 1fr)`,
          gap: 24,
        }}
      >
        {page.cells.map((cell, i) => (
          <ImageCell
            key={i}
            cell={cell}
            cellPath={[...pp, "cells", i]}
            removable={editable && page.cells.length > 1}
            onRemove={() => removeAt([...pp, "cells"], i)}
          />
        ))}
      </div>

      {editable && (
        <button
          onClick={() =>
            insertAt([...pp, "cells"], page.cells.length, {
              src: "",
              caption: "",
            })
          }
          style={{
            alignSelf: "flex-start",
            padding: "8px 16px",
            border: "1px dashed rgba(31,77,61,0.5)",
            background: "transparent",
            color: "rgba(31,77,61,0.85)",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 14,
            fontFamily:
              "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
          }}
        >
          + 新增圖片
        </button>
      )}
    </div>
  );
}

// ─── individual cell ─────────────────────────────────────────────────────

function ImageCell({
  cell,
  cellPath,
  removable,
  onRemove,
}: {
  cell: { src: string; caption?: string; alt?: string };
  cellPath: Path;
  removable: boolean;
  onRemove: () => void;
}) {
  const { editable, update } = useEditor();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const writeSrc = useCallback(
    async (file: Blob, name?: string) => {
      setBusy(true);
      try {
        const dataUrl = await fileToCompressedDataUrl(file);
        update([...cellPath, "src"], dataUrl);
        if (name) update([...cellPath, "alt"], name);
      } finally {
        setBusy(false);
      }
    },
    [update, cellPath],
  );

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) writeSrc(f, f.name);
    e.target.value = "";
  };

  const onDragOver = (e: React.DragEvent) => {
    if (!editable) return;
    e.preventDefault();
    setDragging(true);
  };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e: React.DragEvent) => {
    if (!editable) return;
    e.preventDefault();
    setDragging(false);
    const f = extractImageFromTransfer(e.dataTransfer);
    if (f) writeSrc(f, f.name);
  };

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        position: "relative",
      }}
    >
      <div
        onClick={() => editable && !cell.src && fileRef.current?.click()}
        style={{
          flex: 1,
          background: cell.src ? "transparent" : "#E5EAE0",
          borderRadius: 8,
          overflow: "hidden",
          minHeight: 220,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: editable && !cell.src ? "pointer" : "default",
          border: dragging ? "3px dashed #1F4D3D" : "none",
          position: "relative",
        }}
      >
        {cell.src ? (
          <img
            src={cell.src}
            alt={cell.alt ?? ""}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              userSelect: "none",
            }}
          />
        ) : (
          <span style={{ color: "#8A8A8A", fontSize: 18 }}>
            {editable ? "點 / 拖檔" : "(無圖)"}
          </span>
        )}

        {busy && (
          <div
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              background: "rgba(0,0,0,0.7)",
              color: "#fff",
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 11,
            }}
          >
            處理中…
          </div>
        )}

        {editable && cell.src && (
          <div
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              display: "flex",
              gap: 4,
            }}
          >
            <CellBtn onClick={() => fileRef.current?.click()}>↻</CellBtn>
            {removable && (
              <CellBtn onClick={onRemove} danger>
                ×
              </CellBtn>
            )}
          </div>
        )}

        {editable && (
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onFileInput}
            style={{ display: "none" }}
          />
        )}
      </div>

      <div
        style={{
          fontSize: 18,
          color: "#3A3A3A",
          textAlign: "center",
          letterSpacing: "0.04em",
        }}
      >
        <EditableText
          path={[...cellPath, "caption"]}
          value={cell.caption ?? ""}
          placeholder="(圖說)"
        />
      </div>
    </div>
  );
}

function CellBtn({
  children,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        width: 28,
        height: 28,
        borderRadius: "50%",
        border: "none",
        background: danger ? "rgba(162,58,58,0.9)" : "rgba(0,0,0,0.65)",
        color: "#fff",
        fontSize: 14,
        cursor: "pointer",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}

function ColumnsControl({
  current,
  onChange,
}: {
  current: number;
  onChange: (n: number) => void;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        gap: 4,
        padding: 4,
        background: "#F2F4EE",
        borderRadius: 8,
        alignSelf: "flex-start",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        fontSize: 12,
      }}
    >
      <span style={{ padding: "6px 8px", color: "#666" }}>欄數</span>
      {[2, 3, 4].map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          style={{
            padding: "6px 12px",
            border: "none",
            borderRadius: 6,
            background: current === n ? "#1F4D3D" : "transparent",
            color: current === n ? "#fff" : "#1B1B1B",
            cursor: "pointer",
            fontWeight: 600,
            fontFamily: "inherit",
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
