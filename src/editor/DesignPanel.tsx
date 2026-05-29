"use client";

import { useState } from "react";
import type { Design } from "@/schema/deck";
import { useEditor } from "./EditorContext";
import { DEFAULT_TYPE_SCALE } from "@/renderer/designTokens";
import { Icon } from "./Icon";

// ─── option lists ────────────────────────────────────────────────────────

const PALETTE_KEYS: Array<{ key: keyof Design["palette"]; label: string }> = [
  { key: "bg", label: "背景色" },
  { key: "text", label: "主要文字" },
  { key: "accent", label: "強調色" },
  { key: "muted", label: "灰字" },
  { key: "subtle", label: "細分隔線" },
  { key: "gold", label: "金色 (icon)" },
  { key: "darkBand", label: "深綠 footer band" },
  { key: "greenBand", label: "綠色 band" },
  { key: "softBox", label: "淺色 box" },
];

const FONT_CHOICES: Array<{ label: string; stack: string }> = [
  { label: "宋體 · Songti TC", stack: "'Songti TC','Songti SC','Noto Serif TC',serif" },
  { label: "思源宋體 · Noto Serif", stack: "'Noto Serif TC','Source Han Serif TC',serif" },
  { label: "蘋方 · PingFang TC", stack: "'PingFang TC','PingFang SC','Heiti TC',sans-serif" },
  { label: "思源黑體 · Noto Sans", stack: "'Noto Sans TC','Source Han Sans TC',sans-serif" },
  { label: "黑體 · Heiti TC", stack: "'Heiti TC','STHeiti',sans-serif" },
  { label: "圓體 · Yuanti", stack: "'Yuanti TC','Yuanti SC','PingFang TC',sans-serif" },
  { label: "Helvetica · 純英文", stack: "Helvetica,Arial,sans-serif" },
  { label: "Georgia · 西文襯線", stack: "Georgia,'Times New Roman',serif" },
  { label: "系統預設", stack: "-apple-system,BlinkMacSystemFont,system-ui,sans-serif" },
];

const SIZE_KEYS: Array<{
  key: keyof typeof DEFAULT_TYPE_SCALE;
  label: string;
  min: number;
  max: number;
  step: number;
  hint: string;
}> = [
  { key: "hero", label: "Hero · 封面大標", min: 120, max: 280, step: 4, hint: "封面 hero" },
  { key: "heading", label: "Heading · 章節標題", min: 48, max: 120, step: 2, hint: "問題 / 解法 / 商業模式 標題" },
  { key: "subhead", label: "Subhead · 副標 / 故事", min: 28, max: 64, step: 2, hint: "副標 + 故事段落 + Vision" },
  { key: "body", label: "Body · 內文 / bullet", min: 24, max: 48, step: 2, hint: "Bullet + 一般說明文字" },
  { key: "caption", label: "Caption · 註腳", min: 14, max: 32, step: 2, hint: "footnote 等" },
];

type TabId = "color" | "type" | "layout" | "presets";
const TABS: Array<{ id: TabId; iconName: "color" | "type" | "layout" | "presets"; label: string }> = [
  { id: "color", iconName: "color", label: "顏色" },
  { id: "type", iconName: "type", label: "字型" },
  { id: "layout", iconName: "layout", label: "編排" },
  { id: "presets", iconName: "presets", label: "預設" },
];

// ─── main panel ──────────────────────────────────────────────────────────

export function DesignPanel({
  design,
  open,
  setOpen,
}: {
  design: Design;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const { update } = useEditor();
  const [tab, setTab] = useState<TabId>("color");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        title="設計面板"
        style={{
          position: "fixed",
          right: 16,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 150,
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "1px solid rgba(0,0,0,0.1)",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          cursor: "pointer",
          color: "#1B1B1B",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name="sliders" size={20} />
      </button>
    );
  }

  return (
    <aside
      style={{
        position: "fixed",
        right: 0,
        top: 0,
        bottom: 0,
        width: 380,
        zIndex: 150,
        background: "#fff",
        boxShadow: "-4px 0 24px rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        color: "#1B1B1B",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 18px",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Design</div>
          <div style={{ fontSize: 11, color: "#8A8A8A" }}>
            改色 / 字型 / 對齊
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          title="收起"
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            border: "1px solid rgba(0,0,0,0.08)",
            background: "#F2F4EE",
            cursor: "pointer",
            color: "#1B1B1B",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon name="close" size={13} />
        </button>
      </div>

      {/* Body: rail (left) + content (right) */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Tab rail */}
        <nav
          style={{
            width: 64,
            borderRight: "1px solid rgba(0,0,0,0.06)",
            display: "flex",
            flexDirection: "column",
            padding: "10px 6px",
            gap: 4,
            background: "#FAFAF7",
          }}
        >
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                title={t.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 5,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  background: active ? "#1F4D3D" : "transparent",
                  color: active ? "#fff" : "#1B1B1B",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  transition: "background 0.12s",
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.background = "rgba(31,77,61,0.08)";
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.background = "transparent";
                }}
              >
                <Icon name={t.iconName} size={18} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "18px 18px 24px",
          }}
        >
          {tab === "color" && <ColorTab design={design} update={update} />}
          {tab === "type" && <TypeTab design={design} update={update} />}
          {tab === "layout" && <LayoutTab design={design} update={update} />}
          {tab === "presets" && <PresetsTab update={update} />}
        </div>
      </div>
    </aside>
  );
}

// ─── tab content ────────────────────────────────────────────────────────

type UpdateFn = (path: (string | number)[], value: unknown) => void;

function ColorTab({ design, update }: { design: Design; update: UpdateFn }) {
  return (
    <>
      <TabHeader title="顏色" hint="palette,全 deck 套用" />
      {PALETTE_KEYS.map(({ key, label }) => (
        <ColorRow
          key={key}
          label={label}
          value={design.palette[key] ?? "#000000"}
          onChange={(v) => update(["design", "palette", key], v)}
        />
      ))}
    </>
  );
}

function TypeTab({ design, update }: { design: Design; update: UpdateFn }) {
  return (
    <>
      <TabHeader title="字型" hint="字型選擇 + 字級" />

      <FontDropdown
        label="標題字型"
        value={design.fonts.display}
        onChange={(v) => update(["design", "fonts", "display"], v)}
      />
      <FontDropdown
        label="內文字型"
        value={design.fonts.body}
        onChange={(v) => update(["design", "fonts", "body"], v)}
      />

      <SubHeading title="字級" />

      {SIZE_KEYS.map(({ key, label, min, max, step, hint }) => (
        <SizeRow
          key={key}
          label={label}
          hint={hint}
          min={min}
          max={max}
          step={step}
          value={design.typeScale?.[key] ?? DEFAULT_TYPE_SCALE[key]}
          onChange={(v) => update(["design", "typeScale", key], v)}
          isDefault={
            design.typeScale?.[key] == null ||
            design.typeScale[key] === DEFAULT_TYPE_SCALE[key]
          }
        />
      ))}
    </>
  );
}

function LayoutTab({ design, update }: { design: Design; update: UpdateFn }) {
  const ta = design.layout?.textAlign ?? "left";
  return (
    <>
      <TabHeader title="文字編排" hint="標題 / 副標 / 故事 / Vision 對齊" />
      <AlignToggle
        value={ta}
        onChange={(v) => update(["design", "layout", "textAlign"], v)}
      />
    </>
  );
}

function PresetsTab({ update }: { update: UpdateFn }) {
  return (
    <>
      <TabHeader title="預設組合" hint="一鍵套用整套配色 + 字型" />
      <PresetButton
        name="磚色雜誌"
        colors={{ bg: "#FBF7F0", text: "#1B1B1B", accent: "#A14728" }}
        fontStack={"'Songti TC','Songti SC','Noto Serif TC',serif"}
        onPick={(p) => applyPreset(update, p)}
      />
      <PresetButton
        name="森林綠(預設)"
        colors={{
          bg: "#F2F4EE",
          text: "#1B1B1B",
          accent: "#1F4D3D",
          muted: "#8A8A8A",
          subtle: "#C7CCC1",
          gold: "#C99A3F",
          darkBand: "#0E2820",
          greenBand: "#1F4D3D",
          softBox: "#E5EAE0",
        }}
        fontStack={"'Songti TC','Songti SC','Noto Serif TC',serif"}
        onPick={(p) => applyPreset(update, p)}
      />
      <PresetButton
        name="深夜藍"
        colors={{
          bg: "#0E1820",
          text: "#F5F5F0",
          accent: "#E8C062",
          muted: "#8C9AA8",
          subtle: "#1E2A32",
          gold: "#E8C062",
          darkBand: "#1A2832",
          greenBand: "#2D4456",
          softBox: "#1A2832",
        }}
        fontStack={"'PingFang TC','PingFang SC',sans-serif"}
        onPick={(p) => applyPreset(update, p)}
      />
      <PresetButton
        name="米白極簡"
        colors={{
          bg: "#FAFAF7",
          text: "#222",
          accent: "#222",
          muted: "#999",
          subtle: "#E5E5E0",
          gold: "#B8956A",
          darkBand: "#222",
          greenBand: "#555",
          softBox: "#F0EFEA",
        }}
        fontStack={"'Noto Sans TC','PingFang TC',sans-serif"}
        onPick={(p) => applyPreset(update, p)}
      />
    </>
  );
}

// ─── shared atoms ────────────────────────────────────────────────────────

function TabHeader({ title, hint }: { title: string; hint: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 14, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 11, color: "#8A8A8A", marginTop: 2 }}>
        {hint}
      </div>
    </div>
  );
}

function SubHeading({ title }: { title: string }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.1em",
        color: "#666",
        marginTop: 20,
        marginBottom: 10,
        textTransform: "uppercase",
      }}
    >
      {title}
    </div>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "5px 0",
        fontSize: 13,
      }}
    >
      <span>{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: 28,
            height: 28,
            border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: 4,
            cursor: "pointer",
            padding: 0,
            background: "transparent",
          }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: 80,
            padding: "4px 6px",
            fontSize: 11,
            fontFamily: "monospace",
            border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: 4,
          }}
        />
      </span>
    </label>
  );
}

function FontDropdown({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const match = FONT_CHOICES.find((c) => c.stack === value);
  const isCustom = !match;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        marginBottom: 12,
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
      <select
        value={isCustom ? "__custom__" : value}
        onChange={(e) => {
          if (e.target.value === "__custom__") return;
          onChange(e.target.value);
        }}
        style={{
          padding: "6px 8px",
          fontSize: 13,
          border: "1px solid rgba(0,0,0,0.14)",
          borderRadius: 6,
          background: "#fff",
          color: "#1B1B1B",
          fontFamily: value || undefined,
        }}
      >
        {FONT_CHOICES.map((c) => (
          <option key={c.stack} value={c.stack} style={{ fontFamily: c.stack }}>
            {c.label}
          </option>
        ))}
        {isCustom && (
          <option value="__custom__">— 自訂(下方輸入)</option>
        )}
      </select>
      {isCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="CSS font stack"
          style={{
            padding: "5px 8px",
            fontSize: 11,
            fontFamily: "monospace",
            border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: 4,
          }}
        />
      )}
    </div>
  );
}

function SizeRow({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  isDefault,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  isDefault: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        marginBottom: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
        }}
      >
        <span>{label}</span>
        <span
          style={{
            fontSize: 12,
            fontFamily: "monospace",
            color: isDefault ? "#8A8A8A" : "#1F4D3D",
            fontWeight: isDefault ? 400 : 700,
          }}
        >
          {value}px
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#1F4D3D" }}
      />
      <div style={{ fontSize: 10, color: "#8A8A8A" }}>{hint}</div>
    </div>
  );
}

function AlignToggle({
  value,
  onChange,
}: {
  value: "left" | "center" | "right";
  onChange: (v: "left" | "center" | "right") => void;
}) {
  const options: Array<{
    k: "left" | "center" | "right";
    icon: string;
    label: string;
  }> = [
    { k: "left", icon: "⫷", label: "靠左" },
    { k: "center", icon: "⫶", label: "置中" },
    { k: "right", icon: "⫸", label: "靠右" },
  ];
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
        對齊
      </div>
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: 4,
          background: "#F5F5F0",
          borderRadius: 8,
        }}
      >
        {options.map((o) => {
          const active = value === o.k;
          return (
            <button
              key={o.k}
              onClick={() => onChange(o.k)}
              style={{
                flex: 1,
                padding: "10px 0",
                border: "none",
                borderRadius: 6,
                background: active ? "#1F4D3D" : "transparent",
                color: active ? "#fff" : "#1B1B1B",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                fontFamily: "inherit",
              }}
            >
              <span style={{ fontSize: 20 }}>{o.icon}</span>
              <span>{o.label}</span>
            </button>
          );
        })}
      </div>
      <div
        style={{
          fontSize: 11,
          color: "#8A8A8A",
          marginTop: 10,
          lineHeight: 1.4,
        }}
      >
        BarBullet 的綠色橫條結構上固定靠左, 此設定影響標題、副標、故事段落、Vision。
      </div>
    </div>
  );
}

type Preset = {
  colors: Record<string, string>;
  fontStack: string;
};

function applyPreset(update: UpdateFn, p: Preset) {
  Object.entries(p.colors).forEach(([k, v]) =>
    update(["design", "palette", k], v),
  );
  update(["design", "fonts", "display"], p.fontStack);
  update(["design", "fonts", "body"], p.fontStack);
}

function PresetButton({
  name,
  colors,
  fontStack,
  onPick,
}: {
  name: string;
  colors: Record<string, string>;
  fontStack: string;
  onPick: (p: Preset) => void;
}) {
  return (
    <button
      onClick={() => onPick({ colors, fontStack })}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "10px 12px",
        border: "1px solid rgba(0,0,0,0.1)",
        borderRadius: 8,
        background: "#fff",
        cursor: "pointer",
        marginBottom: 8,
        textAlign: "left",
        fontSize: 13,
        fontFamily: "inherit",
        color: "#1B1B1B",
      }}
    >
      <span style={{ display: "flex" }}>
        {[colors.bg, colors.text, colors.accent].map((c, i) => (
          <span
            key={i}
            style={{
              width: 18,
              height: 18,
              background: c,
              borderRadius: "50%",
              marginLeft: i === 0 ? 0 : -5,
              border: "1px solid rgba(0,0,0,0.1)",
            }}
          />
        ))}
      </span>
      <span>{name}</span>
    </button>
  );
}
