"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Page, Design } from "@/schema/deck";
import { useEditor, type Path } from "@/editor/EditorContext";
import { EditableText } from "@/editor/EditableText";
import {
  extractImageFromTransfer,
  fileToCompressedDataUrl,
  filterCss,
  urlToCompressedDataUrl,
} from "@/editor/imageUtils";
import { Icon } from "@/editor/Icon";
import { fill } from "./primitives";

type ImagePageT = Extract<Page, { layout: "image" }>;

export function ImageLayout({
  page,
  pageIdx,
  design,
}: {
  page: ImagePageT;
  pageIdx: number;
  design: Design;
}) {
  const { editable, update } = useEditor();
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showAdjust, setShowAdjust] = useState(false);
  const [busy, setBusy] = useState(false);

  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const fit = page.fit ?? "cover";
  const position = page.position ?? "center";
  const scale = page.scale ?? 1;
  const filter = filterCss(page.filter);

  // ─── upload helpers ─────────────────────────────────────────────────────

  const writeSrc = useCallback(
    async (file: Blob | string, altName?: string) => {
      setBusy(true);
      try {
        const dataUrl =
          typeof file === "string"
            ? await urlToCompressedDataUrl(file)
            : await fileToCompressedDataUrl(file);
        update([...pp, "src"], dataUrl);
        if (altName) update([...pp, "alt"], altName);
      } finally {
        setBusy(false);
      }
    },
    [update, pp],
  );

  const pickFile = () => fileRef.current?.click();

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const submitUrl = async () => {
    if (!urlInput.trim()) return;
    await writeSrc(urlInput.trim());
    setUrlInput("");
    setShowUrl(false);
  };

  // ─── clipboard paste — only when this page is current and editable ──────

  useEffect(() => {
    if (!editable) return;
    const handler = (e: ClipboardEvent) => {
      // ignore if user is editing text
      const target = e.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      const f = extractImageFromTransfer(e.clipboardData);
      if (f) {
        e.preventDefault();
        writeSrc(f, "pasted-" + Date.now().toString(36));
      }
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  }, [editable, writeSrc]);

  // ─── focal-point drag ────────────────────────────────────────────────────

  const onImgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || !page.src) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY };
    const startPos = parsePosition(position);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => {
      const dx = ((ev.clientX - start.x) / rect.width) * 100;
      const dy = ((ev.clientY - start.y) / rect.height) * 100;
      const nx = clamp(startPos.x - dx, 0, 100);
      const ny = clamp(startPos.y - dy, 0, 100);
      update([...pp, "position"], `${nx.toFixed(1)}% ${ny.toFixed(1)}%`);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // ─── render ─────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        ref={dropRef}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onPointerDown={onImgPointerDown}
        style={{
          flex: 1,
          position: "relative",
          background: page.src ? "transparent" : "#E5EAE0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          cursor: editable && page.src && fit === "cover" ? "move" : "default",
        }}
      >
        {page.src ? (
          <img
            src={page.src}
            alt={page.alt ?? ""}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: fit,
              objectPosition: position,
              transform: `scale(${scale})`,
              transformOrigin: "center",
              filter,
              userSelect: "none",
              pointerEvents: "none",
            }}
          />
        ) : (
          <EmptyState editable={editable} />
        )}

        {dragging && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(31,77,61,0.18)",
              border: "4px dashed #1F4D3D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              color: "#1F4D3D",
              fontWeight: 700,
              pointerEvents: "none",
            }}
          >
            放開來上傳
          </div>
        )}

        {busy && (
          <div
            style={{
              position: "absolute",
              top: 24,
              left: 24,
              background: "rgba(0,0,0,0.7)",
              color: "#fff",
              padding: "8px 14px",
              borderRadius: 999,
              fontSize: 14,
              fontFamily:
                "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
            }}
          >
            處理中…
          </div>
        )}

        {editable && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              style={{ display: "none" }}
            />

            <ImageToolbar
              hasSrc={!!page.src}
              fit={fit}
              onPick={pickFile}
              onUrl={() => setShowUrl((v) => !v)}
              onToggleFit={() =>
                update([...pp, "fit"], fit === "cover" ? "contain" : "cover")
              }
              onAdjust={() => setShowAdjust((v) => !v)}
              showUrl={showUrl}
              showAdjust={showAdjust}
            />

            {showUrl && (
              <UrlInput
                value={urlInput}
                onChange={setUrlInput}
                onSubmit={submitUrl}
                onCancel={() => {
                  setShowUrl(false);
                  setUrlInput("");
                }}
              />
            )}

            {showAdjust && page.src && (
              <AdjustPanel
                pp={pp}
                page={page}
                onClose={() => setShowAdjust(false)}
              />
            )}
          </>
        )}
      </div>

      {(page.caption != null && page.caption !== "") || editable ? (
        <div
          style={{
            padding: "20px 80px",
            fontSize: 26,
            color: p.text,
            background: p.bg,
            textAlign: "right",
            letterSpacing: "0.04em",
          }}
        >
          <EditableText
            path={[...pp, "caption"]}
            value={page.caption ?? ""}
            placeholder="(可選的圖說)"
          />
        </div>
      ) : null}
    </div>
  );
}

// ─── inner UI ─────────────────────────────────────────────────────────────

function EmptyState({ editable }: { editable: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        color: "#8A8A8A",
      }}
    >
      <Icon name="image" size={64} weight={1.2} />
      <span style={{ fontSize: 26 }}>
        {editable
          ? "拖檔 / 貼 URL / ⌘V 截圖 / 點下方按鈕"
          : "(尚未選圖片)"}
      </span>
    </div>
  );
}

function ImageToolbar({
  hasSrc,
  fit,
  onPick,
  onUrl,
  onToggleFit,
  onAdjust,
  showUrl,
  showAdjust,
}: {
  hasSrc: boolean;
  fit: "cover" | "contain";
  onPick: () => void;
  onUrl: () => void;
  onToggleFit: () => void;
  onAdjust: () => void;
  showUrl: boolean;
  showAdjust: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 24,
        right: 24,
        display: "flex",
        gap: 8,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
        borderRadius: 999,
        padding: 4,
      }}
    >
      <PillBtn onClick={onPick}>
        <Icon name="upload" size={13} />
        <span>{hasSrc ? "換圖" : "選圖"}</span>
      </PillBtn>
      <PillBtn onClick={onUrl} active={showUrl}>
        <Icon name="link" size={13} />
        <span>URL</span>
      </PillBtn>
      {hasSrc && (
        <>
          <PillBtn onClick={onToggleFit}>
            <Icon
              name={fit === "cover" ? "fit-contain" : "fit-cover"}
              size={13}
            />
            <span>{fit === "cover" ? "Contain" : "Cover"}</span>
          </PillBtn>
          <PillBtn onClick={onAdjust} active={showAdjust}>
            <Icon name="sliders" size={13} />
            <span>調整</span>
          </PillBtn>
        </>
      )}
    </div>
  );
}

function PillBtn({
  children,
  onClick,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: active ? "#1F4D3D" : "transparent",
        color: "#fff",
        border: "none",
        borderRadius: 999,
        padding: "8px 14px",
        fontSize: 13,
        cursor: "pointer",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      }}
    >
      {children}
    </button>
  );
}

function UrlInput({
  value,
  onChange,
  onSubmit,
  onCancel,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 80,
        right: 24,
        background: "#fff",
        borderRadius: 8,
        padding: 12,
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
        display: "flex",
        gap: 8,
        alignItems: "center",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      }}
    >
      <input
        autoFocus
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit();
          if (e.key === "Escape") onCancel();
        }}
        placeholder="貼圖片網址..."
        style={{
          width: 320,
          padding: "8px 10px",
          fontSize: 14,
          border: "1px solid rgba(0,0,0,0.14)",
          borderRadius: 6,
        }}
      />
      <button
        onClick={onSubmit}
        style={{
          padding: "8px 14px",
          background: "#1F4D3D",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          fontSize: 14,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        OK
      </button>
    </div>
  );
}

function AdjustPanel({
  pp,
  page,
  onClose,
}: {
  pp: Path;
  page: ImagePageT;
  onClose: () => void;
}) {
  const { update } = useEditor();
  const scale = page.scale ?? 1;
  const brightness = page.filter?.brightness ?? 1;
  const contrast = page.filter?.contrast ?? 1;
  const saturate = page.filter?.saturate ?? 1;

  const reset = () => {
    update([...pp, "scale"], 1);
    update([...pp, "position"], "center");
    update([...pp, "filter"], { brightness: 1, contrast: 1, saturate: 1 });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 80,
        right: 24,
        background: "#fff",
        borderRadius: 10,
        padding: 16,
        width: 260,
        boxShadow: "0 4px 24px rgba(0,0,0,0.18)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        color: "#1B1B1B",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 700 }}>圖片調整</span>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 14,
            color: "#666",
          }}
        >
          ✕
        </button>
      </div>

      <Slider
        label="縮放"
        value={scale}
        min={1}
        max={3}
        step={0.05}
        onChange={(v) => update([...pp, "scale"], v)}
        suffix="×"
      />
      <Slider
        label="亮度"
        value={brightness}
        min={0.4}
        max={1.6}
        step={0.05}
        onChange={(v) =>
          update([...pp, "filter"], { ...page.filter, brightness: v })
        }
        suffix="×"
      />
      <Slider
        label="對比"
        value={contrast}
        min={0.4}
        max={1.6}
        step={0.05}
        onChange={(v) =>
          update([...pp, "filter"], { ...page.filter, contrast: v })
        }
        suffix="×"
      />
      <Slider
        label="飽和度"
        value={saturate}
        min={0}
        max={2}
        step={0.05}
        onChange={(v) =>
          update([...pp, "filter"], { ...page.filter, saturate: v })
        }
        suffix="×"
      />

      <div
        style={{
          fontSize: 11,
          color: "#8A8A8A",
          lineHeight: 1.5,
          marginTop: 6,
        }}
      >
        cover 模式下,圖上拖動可改焦點位置。
      </div>

      <button
        onClick={reset}
        style={{
          padding: "8px 12px",
          background: "#F2F4EE",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: 6,
          fontSize: 13,
          cursor: "pointer",
          fontFamily: "inherit",
          color: "#1B1B1B",
        }}
      >
        重設為原圖
      </button>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
        }}
      >
        <span>{label}</span>
        <span style={{ fontFamily: "monospace", color: "#666" }}>
          {value.toFixed(2)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ accentColor: "#1F4D3D" }}
      />
    </div>
  );
}

// ─── tiny helpers ─────────────────────────────────────────────────────────

function parsePosition(s: string): { x: number; y: number } {
  if (s === "center") return { x: 50, y: 50 };
  const parts = s.split(/\s+/);
  const x = parsePct(parts[0]) ?? 50;
  const y = parsePct(parts[1]) ?? 50;
  return { x, y };
}
function parsePct(s: string | undefined): number | null {
  if (!s) return null;
  const m = s.match(/^([\d.]+)%?$/);
  if (!m) return null;
  return Number(m[1]);
}
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
