"use client";

import { useCallback, useRef, useState } from "react";
import { useEditor, type Path } from "@/editor/EditorContext";
import {
  extractImageFromTransfer,
  fileToCompressedDataUrl,
} from "@/editor/imageUtils";

type InlineImage = {
  src: string;
  alt?: string;
  position?: "left" | "right";
  widthPct?: number;
  fit?: "cover" | "contain";
};

/**
 * Renders an optional side image inside `content` / `two-col` layouts.
 *
 * - If `image` is undefined in view mode → renders nothing
 * - In edit mode without an image → shows a small "+ 加圖" affordance
 * - With image → renders the image with upload/replace/remove controls
 *
 * Parent layout decides positioning; this component only owns the slot.
 */
export function InlineImageSlot({
  image,
  imagePath,
  onAdd,
  onRemove,
}: {
  image: InlineImage | undefined;
  imagePath: Path;
  onAdd: () => void;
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
        update([...imagePath, "src"], dataUrl);
        if (name) update([...imagePath, "alt"], name);
      } finally {
        setBusy(false);
      }
    },
    [update, imagePath],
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

  // Empty + view mode → render nothing
  if (!image && !editable) return null;

  // Empty + edit mode → render small "+ 加圖" affordance (positioned where parent expects)
  if (!image) {
    return (
      <button
        onClick={onAdd}
        style={{
          padding: "10px 16px",
          background: "transparent",
          border: "1px dashed rgba(31,77,61,0.4)",
          borderRadius: 6,
          color: "rgba(31,77,61,0.7)",
          cursor: "pointer",
          fontSize: 13,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
          alignSelf: "flex-start",
        }}
      >
        + 加側圖
      </button>
    );
  }

  const fit = image.fit ?? "cover";

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => editable && !image.src && fileRef.current?.click()}
      style={{
        width: "100%",
        height: "100%",
        background: image.src ? "transparent" : "#E5EAE0",
        borderRadius: 8,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: editable && !image.src ? "pointer" : "default",
        border: dragging ? "3px dashed #1F4D3D" : "none",
      }}
    >
      {image.src ? (
        <img
          src={image.src}
          alt={image.alt ?? ""}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: fit,
            userSelect: "none",
          }}
        />
      ) : (
        <span style={{ color: "#8A8A8A", fontSize: 22 }}>
          {editable ? "點 / 拖檔" : ""}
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
            fontSize: 12,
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
            onChange={onFileInput}
            style={{ display: "none" }}
          />
          <div
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              display: "flex",
              gap: 4,
            }}
          >
            {image.src && (
              <SlotBtn onClick={() => fileRef.current?.click()}>↻</SlotBtn>
            )}
            <SlotBtn
              onClick={() =>
                update(
                  [...imagePath, "position"],
                  image.position === "left" ? "right" : "left",
                )
              }
              title="左右切換"
            >
              ⇄
            </SlotBtn>
            <SlotBtn
              onClick={() =>
                update(
                  [...imagePath, "fit"],
                  fit === "cover" ? "contain" : "cover",
                )
              }
              title="Cover / Contain"
            >
              {fit === "cover" ? "▣" : "↔"}
            </SlotBtn>
            <SlotBtn onClick={onRemove} danger title="移除側圖">
              ×
            </SlotBtn>
          </div>
        </>
      )}
    </div>
  );
}

function SlotBtn({
  children,
  onClick,
  danger,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={title}
      style={{
        width: 28,
        height: 28,
        borderRadius: "50%",
        border: "none",
        background: danger ? "rgba(162,58,58,0.9)" : "rgba(0,0,0,0.65)",
        color: "#fff",
        fontSize: 13,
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
