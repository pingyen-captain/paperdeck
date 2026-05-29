import type { CSSProperties, ReactNode } from "react";
import type { Design, RichText, FooterBand } from "@/schema/deck";
import { EditableText } from "@/editor/EditableText";

type Path = (string | number)[];

// ─── inline primitives shared by all layouts ─────────────────────────────

export function Rich({
  runs,
  accent,
  bold = true,
  pathPrefix,
}: {
  runs: RichText;
  accent: string;
  bold?: boolean;
  pathPrefix?: Path;
}) {
  return (
    <>
      {runs.map((r, i) => {
        const style: CSSProperties | undefined = r.emphasis
          ? { color: accent, fontWeight: bold ? 700 : 500 }
          : undefined;
        return (
          <span key={i} style={style}>
            {pathPrefix ? (
              <EditableText
                path={[...pathPrefix, i, "text"]}
                value={r.text}
              />
            ) : (
              r.text
            )}
          </span>
        );
      })}
    </>
  );
}

export function Eyebrow({
  zh,
  en,
  accent,
  pagePath,
}: {
  zh?: string;
  en?: string;
  accent: string;
  pagePath?: Path;
}) {
  if (!zh && !en) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        color: accent,
        fontSize: 24,
        letterSpacing: "0.18em",
        fontWeight: 600,
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: 72,
          height: 3,
          background: accent,
        }}
      />
      {zh != null && (
        <span>
          {pagePath ? (
            <EditableText
              path={[...pagePath, "eyebrow_zh"]}
              value={zh}
              placeholder="(中文標籤)"
            />
          ) : (
            zh
          )}
        </span>
      )}
      {zh && en && <span>·</span>}
      {en != null && (
        <span>
          {pagePath ? (
            <EditableText
              path={[...pagePath, "eyebrow_en"]}
              value={en}
              placeholder="(EN LABEL)"
            />
          ) : (
            en
          )}
        </span>
      )}
    </div>
  );
}

export function BarBullet({
  children,
  accent,
  size = 36,
}: {
  children: ReactNode;
  accent: string;
  size?: number;
}) {
  return (
    <div style={{ display: "flex", gap: 22, alignItems: "flex-start" }}>
      <span
        style={{
          display: "inline-block",
          width: 5,
          minWidth: 5,
          height: size * 1.2,
          background: accent,
          marginTop: 6,
        }}
      />
      <span style={{ fontSize: size, lineHeight: 1.45, fontWeight: 500 }}>
        {children}
      </span>
    </div>
  );
}

// ─── footer band variants ────────────────────────────────────────────────

export function FooterBandRender({
  band,
  design,
  pagePath,
}: {
  band: FooterBand;
  design: Design;
  pagePath?: Path;
}) {
  const p = design.palette;
  const gold = p.gold ?? "#C99A3F";
  const muted = p.muted ?? "#8A8A8A";
  const darkBand = p.darkBand ?? "#0E2820";
  const greenBand = p.greenBand ?? "#1F4D3D";
  const softBox = p.softBox ?? "#E5EAE0";

  const bp: Path | undefined = pagePath
    ? [...pagePath, "footer_band"]
    : undefined;

  if (band.variant === "why-now") {
    return (
      <div
        style={{
          background: softBox,
          borderRadius: 6,
          padding: "28px 40px",
          fontSize: 30,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <span style={{ color: gold, fontSize: 32 }}>⚡</span>
        <span style={{ fontWeight: 700 }}>
          {bp ? (
            <EditableText path={[...bp, "eyebrow"]} value={band.eyebrow} />
          ) : (
            band.eyebrow
          )}
        </span>
        <span style={{ color: muted }}>——</span>
        <span>
          <Rich
            runs={band.body}
            accent={p.accent}
            pathPrefix={bp ? [...bp, "body"] : undefined}
          />
        </span>
      </div>
    );
  }

  if (band.variant === "red-line") {
    return (
      <div
        style={{
          background: darkBand,
          borderRadius: 6,
          padding: "24px 36px",
          color: "#F2EAD0",
          display: "flex",
          gap: 40,
          alignItems: "center",
          borderLeft: `6px solid ${gold}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div
            style={{
              color: gold,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: "0.04em",
            }}
          >
            {bp ? (
              <EditableText path={[...bp, "title"]} value={band.title} />
            ) : (
              band.title
            )}
          </div>
          <div style={{ fontSize: 20, color: "#D9D3C0" }}>
            {bp ? (
              <EditableText path={[...bp, "subtitle"]} value={band.subtitle} />
            ) : (
              band.subtitle
            )}
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", gap: 32 }}>
          {band.cells.map((c, i) => (
            <div
              key={i}
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ color: gold, fontWeight: 700, fontSize: 24 }}>
                {bp ? (
                  <EditableText
                    path={[...bp, "cells", i, "label"]}
                    value={c.label}
                  />
                ) : (
                  c.label
                )}
              </div>
              <div style={{ fontSize: 24, color: "#E8E4D6", lineHeight: 1.45 }}>
                {bp ? (
                  <EditableText
                    path={[...bp, "cells", i, "body"]}
                    value={c.body}
                  />
                ) : (
                  c.body
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (band.variant === "stats") {
    return (
      <>
        <div
          style={{
            background: greenBand,
            borderRadius: 6,
            padding: "28px 40px",
            display: "flex",
            alignItems: "center",
            marginTop: 28,
          }}
        >
          {band.cells.map((c, i) => (
            <Stat
              key={i}
              big={c.big}
              label={c.label}
              divider={i < band.cells.length - 1}
              pathBig={bp ? [...bp, "cells", i, "big"] : undefined}
              pathLabel={bp ? [...bp, "cells", i, "label"] : undefined}
            />
          ))}
        </div>
        {band.footnote != null && (
          <div style={{ fontSize: 18, color: muted, marginTop: 16 }}>
            {bp ? (
              <EditableText
                path={[...bp, "footnote"]}
                value={band.footnote}
                placeholder="(footnote)"
              />
            ) : (
              band.footnote
            )}
          </div>
        )}
      </>
    );
  }

  if (band.variant === "ask") {
    return (
      <div
        style={{
          background: greenBand,
          borderRadius: 6,
          padding: "24px 36px",
          display: "flex",
          alignItems: "center",
          gap: 36,
          color: "#FFFDF6",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: gold, fontSize: 26 }}>★</span>
          <span
            style={{ fontWeight: 800, fontSize: 28, letterSpacing: "0.08em" }}
          >
            {bp ? (
              <EditableText path={[...bp, "label"]} value={band.label} />
            ) : (
              band.label
            )}
          </span>
        </div>
        <div style={{ fontSize: 44, fontWeight: 900 }}>
          {bp ? (
            <EditableText path={[...bp, "amount"]} value={band.amount} />
          ) : (
            band.amount
          )}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 22, color: "#D5E0D6" }}>
          {bp ? (
            <EditableText path={[...bp, "breakdown"]} value={band.breakdown} />
          ) : (
            band.breakdown
          )}
        </div>
      </div>
    );
  }

  return null;
}

function Stat({
  big,
  label,
  divider,
  pathBig,
  pathLabel,
}: {
  big: string;
  label: string;
  divider: boolean;
  pathBig?: Path;
  pathLabel?: Path;
}) {
  return (
    <>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
        }}
      >
        <div
          style={{ fontSize: 72, fontWeight: 900, color: "#FFFDF6", lineHeight: 1 }}
        >
          {pathBig ? <EditableText path={pathBig} value={big} /> : big}
        </div>
        <div
          style={{ fontSize: 22, color: "#E8EFE5", letterSpacing: "0.06em" }}
        >
          {pathLabel ? (
            <EditableText path={pathLabel} value={label} />
          ) : (
            label
          )}
        </div>
      </div>
      {divider && (
        <div style={{ width: 1, height: 80, background: "#3F6A5A" }} />
      )}
    </>
  );
}

// ─── shared layout helpers ───────────────────────────────────────────────

export const fill = (bg: string, font: string): CSSProperties => ({
  width: "100%",
  height: "100%",
  fontFamily: font,
  color: "#1B1B1B",
  background: bg,
});
