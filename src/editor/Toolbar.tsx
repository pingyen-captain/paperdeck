"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./Icon";

type SaveState = "idle" | "saving" | "saved" | "error";

export function Toolbar({
  title,
  slug,
  saveState,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onDownload,
  onInsertImage,
  onInsertImageGrid,
  onInsertSideImage,
  currentLayoutSupportsSideImage,
  onExportPptx,
}: {
  title: string;
  slug: string;
  saveState: SaveState;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onDownload: () => void;
  onInsertImage: () => void;
  onInsertImageGrid: () => void;
  onInsertSideImage: () => void;
  currentLayoutSupportsSideImage: boolean;
  onExportPptx: () => void | Promise<void>;
}) {
  const [exporting, setExporting] = useState(false);
  const runExport = async () => {
    setExporting(true);
    try {
      await onExportPptx();
    } finally {
      setExporting(false);
    }
  };
  const [insertOpen, setInsertOpen] = useState(false);

  return (
    <div
      style={{
        position: "fixed",
        top: 12,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 14px",
        background: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(10px)",
        borderRadius: 999,
        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
        fontSize: 13,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        color: "#1B1B1B",
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontWeight: 600,
          maxWidth: 200,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
        title={title}
      >
        {title}
      </span>

      <Sep />

      <IconBtn title="上一步 (⌘Z)" disabled={!canUndo} onClick={onUndo}>
        <Icon name="undo" size={14} />
      </IconBtn>
      <IconBtn title="下一步 (⌘⇧Z)" disabled={!canRedo} onClick={onRedo}>
        <Icon name="redo" size={14} />
      </IconBtn>

      <Sep />

      <div style={{ position: "relative" }}>
        <button
          onClick={() => setInsertOpen((v) => !v)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            background: insertOpen ? "#1F4D3D" : "#F2F4EE",
            color: insertOpen ? "#fff" : "#1B1B1B",
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 999,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            fontFamily: "inherit",
          }}
          title="插入"
        >
          <Icon name="plus" size={13} />
          <span>插入</span>
        </button>
        {insertOpen && (
          <InsertMenu
            onClose={() => setInsertOpen(false)}
            actions={[
              {
                label: "全頁圖",
                desc: "新增一頁,選圖填滿整版",
                icon: "image",
                onClick: () => {
                  onInsertImage();
                  setInsertOpen(false);
                },
              },
              {
                label: "圖片牆",
                desc: "新增一頁 2-4 欄圖片",
                icon: "layout",
                onClick: () => {
                  onInsertImageGrid();
                  setInsertOpen(false);
                },
              },
              ...(currentLayoutSupportsSideImage
                ? [
                    {
                      label: "側圖到當前頁",
                      desc: "Content layout 右側加 40% 圖",
                      icon: "image" as const,
                      onClick: () => {
                        onInsertSideImage();
                        setInsertOpen(false);
                      },
                    },
                  ]
                : []),
            ]}
          />
        )}
      </div>

      <Sep />

      <SaveBadge state={saveState} />

      <Sep />

      <button
        onClick={runExport}
        disabled={exporting}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "5px 12px",
          background: exporting ? "#F0F0EC" : "#1F4D3D",
          color: exporting ? "rgba(0,0,0,0.3)" : "#fff",
          border: "none",
          borderRadius: 999,
          cursor: exporting ? "not-allowed" : "pointer",
          fontSize: 12,
          fontWeight: 600,
          fontFamily: "inherit",
        }}
        title="匯出 .pptx (PPT / Keynote 都打得開)"
      >
        <Icon name="download" size={12} />
        <span>{exporting ? "匯出中…" : "PPT"}</span>
      </button>

      <IconBtn title="下載目前 deck.json" onClick={onDownload}>
        <Icon name="download" size={13} />
      </IconBtn>

      <IconBtn title="還原 deck.json" onClick={onReset} variant="ghost">
        <Icon name="reset" size={13} />
      </IconBtn>

      <Sep />

      <Link
        href={`/d/${slug}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          textDecoration: "none",
          color: "#1B1B1B",
          background: "#F2F4EE",
          border: "1px solid rgba(0,0,0,0.08)",
          borderRadius: 999,
          padding: "6px 12px",
          fontSize: 12,
        }}
        title="切到觀看模式"
      >
        <Icon name="eye" size={13} />
        <span>View</span>
      </Link>
    </div>
  );
}

function InsertMenu({
  onClose,
  actions,
}: {
  onClose: () => void;
  actions: Array<{
    label: string;
    desc: string;
    icon: Parameters<typeof Icon>[0]["name"];
    onClick: () => void;
  }>;
}) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 199,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "calc(100% + 8px)",
          left: 0,
          minWidth: 260,
          background: "#fff",
          borderRadius: 10,
          boxShadow: "0 8px 28px rgba(0,0,0,0.15)",
          padding: 6,
          zIndex: 201,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {actions.map((a, i) => (
          <button
            key={i}
            onClick={a.onClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 12px",
              background: "transparent",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontFamily: "inherit",
              textAlign: "left",
              color: "#1B1B1B",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(31,77,61,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                background: "#F2F4EE",
                borderRadius: 8,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#1F4D3D",
                flexShrink: 0,
              }}
            >
              <Icon name={a.icon} size={18} />
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{a.label}</span>
              <span style={{ fontSize: 11, color: "#8A8A8A" }}>{a.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

function IconBtn({
  children,
  onClick,
  title,
  disabled,
  variant = "filled",
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  disabled?: boolean;
  variant?: "filled" | "ghost";
}) {
  const base: React.CSSProperties = {
    width: 28,
    height: 28,
    borderRadius: "50%",
    border: "1px solid rgba(0,0,0,0.08)",
    cursor: disabled ? "not-allowed" : "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: disabled ? "rgba(0,0,0,0.25)" : "#1B1B1B",
    fontFamily: "inherit",
    padding: 0,
  };
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...base,
        background:
          variant === "ghost"
            ? "transparent"
            : disabled
              ? "#F0F0EC"
              : "#F2F4EE",
      }}
    >
      {children}
    </button>
  );
}

function Sep() {
  return (
    <span
      style={{
        width: 1,
        height: 16,
        background: "rgba(0, 0, 0, 0.12)",
      }}
    />
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  const label: Record<SaveState, string> = {
    idle: "—",
    saving: "存檔中…",
    saved: "已存",
    error: "失敗",
  };
  const color: Record<SaveState, string> = {
    idle: "#8A8A8A",
    saving: "#C99A3F",
    saved: "#1F4D3D",
    error: "#A23A3A",
  };
  return (
    <span style={{ color: color[state], fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>
      {state === "saved" && <Icon name="check" size={11} />}
      {label[state]}
    </span>
  );
}
